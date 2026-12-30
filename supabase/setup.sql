-- Cloudwick: online saves and co-op rooms. Safe to run more than once.
-- Everything here is reached with the public browser key, so every table has row-level security.

-- One world per account. The game sends the revision it last saw, so two devices can't silently overwrite each other.
create table if not exists public.worlds (
  owner uuid primary key default auth.uid() references auth.users on delete cascade,
  rev bigint not null default 1,
  data text not null check (octet_length(data) <= 600000),
  info jsonb not null default '{}' check (octet_length(info::text) <= 500),
  updated_at timestamptz not null default now()
);
alter table public.worlds enable row level security;
revoke all on public.worlds from anon, authenticated;
grant select on public.worlds to authenticated;
grant insert (data, info), update (data, info) on public.worlds to authenticated;
drop policy if exists "own world: read" on public.worlds;
drop policy if exists "own world: add" on public.worlds;
drop policy if exists "own world: change" on public.worlds;
create policy "own world: read" on public.worlds for select to authenticated using (owner = (select auth.uid()));
create policy "own world: add" on public.worlds for insert to authenticated with check (owner = (select auth.uid()));
create policy "own world: change" on public.worlds for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create or replace function public.bump_world() returns trigger language plpgsql set search_path = '' as $$
begin new.rev := old.rev + 1; new.updated_at := now(); return new; end $$;
revoke execute on function public.bump_world() from public, anon, authenticated;
drop trigger if exists bump_world on public.worlds;
create trigger bump_world before update on public.worlds for each row execute function public.bump_world();

-- Co-op rooms. Players only ever read their own memberships; the functions below do the rest.
create table if not exists public.rooms (
  code text primary key,
  host uuid not null unique references auth.users on delete cascade,
  opened_at timestamptz not null default now()
);
create table if not exists public.room_members (
  code text not null references public.rooms on delete cascade,
  player uuid not null references auth.users on delete cascade,
  primary key (code, player)
);
create index if not exists room_members_player on public.room_members (player);
create table if not exists public.join_tries (
  player uuid primary key references auth.users on delete cascade,
  since timestamptz not null default now(),
  n int not null default 0
);
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.join_tries enable row level security;
revoke all on public.rooms, public.room_members, public.join_tries from anon, authenticated;
grant select on public.room_members to authenticated;
drop policy if exists "own memberships" on public.room_members;
create policy "own memberships" on public.room_members for select to authenticated using (player = (select auth.uid()));

-- Opens your room and returns its code. The code stays the same until you ask for a new one, which shuts everyone else out.
create or replace function public.open_room(fresh boolean default false) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); c text; abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea;
begin
  if me is null then raise exception 'sign in first'; end if;
  if fresh then delete from public.rooms where host = me; end if;
  update public.rooms set opened_at = now() where host = me returning code into c;
  while c is null loop
    b := decode(replace(gen_random_uuid()::text, '-', ''), 'hex'); c := '';
    for i in 0..5 loop c := c || substr(abc, 1 + get_byte(b, i) % length(abc), 1); end loop;
    insert into public.rooms (code, host) values (c, me) on conflict do nothing;
    if not found then select code into c from public.rooms where host = me; end if;
  end loop;
  insert into public.room_members (code, player) values (c, me) on conflict do nothing;
  return c;
end $$;

-- Joins a room by code. Wrong codes are limited to 20 an hour for each player.
create or replace function public.join_room(room text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); c text; tries int;
begin
  if me is null then raise exception 'sign in first'; end if;
  insert into public.join_tries as t (player, n) values (me, 1)
    on conflict (player) do update set n = case when t.since < now() - interval '1 hour' then 1 else t.n + 1 end,
      since = case when t.since < now() - interval '1 hour' then now() else t.since end
    returning n into tries;
  if tries > 20 then return 'wait'; end if;
  select code into c from public.rooms where code = upper(trim(room)) and opened_at > now() - interval '2 days';
  if c is null then return null; end if;
  if (select count(*) from public.room_members where code = c) >= 30 then return 'full'; end if;
  insert into public.room_members (code, player) values (c, me) on conflict do nothing;
  delete from public.join_tries where player = me;
  return c;
end $$;

-- Deletes your account, your online world and your room.
create or replace function public.delete_me() returns void language plpgsql security definer set search_path = '' as $$
begin if auth.uid() is not null then delete from auth.users where id = auth.uid(); end if; end $$;

revoke execute on function public.open_room(boolean), public.join_room(text), public.delete_me() from public, anon;
grant execute on function public.open_room(boolean), public.join_room(text), public.delete_me() to authenticated;

-- Realtime: only people in a room can hear it or speak in it.
drop policy if exists "cloudwick room: listen" on realtime.messages;
drop policy if exists "cloudwick room: speak" on realtime.messages;
create policy "cloudwick room: listen" on realtime.messages for select to authenticated using (
  realtime.messages.extension = 'broadcast' and exists (select 1 from public.room_members m where m.player = (select auth.uid()) and 'room:' || m.code = (select realtime.topic())));
create policy "cloudwick room: speak" on realtime.messages for insert to authenticated with check (
  realtime.messages.extension = 'broadcast' and exists (select 1 from public.room_members m where m.player = (select auth.uid()) and 'room:' || m.code = (select realtime.topic())));
