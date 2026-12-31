-- Cloudwick: accounts and online saves. Safe to run more than once, and it brings an earlier version of the table up to date.
-- Everything here is reached with the public browser key, so every table has row-level security.

-- Up to 20 worlds per account. The game sends the revision it last saw, so two devices can't silently overwrite each other.
-- A deleted world leaves an empty line behind, so the player's other devices know to delete it too.
create table if not exists public.worlds (
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null default 'first',
  rev bigint not null default 1,
  data text not null check (octet_length(data) <= 600000),
  info jsonb not null default '{}' check (octet_length(info::text) <= 500),
  gone boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
alter table public.worlds add column if not exists id text not null default 'first';
alter table public.worlds add column if not exists gone boolean not null default false;
alter table public.worlds drop constraint if exists worlds_pkey;
alter table public.worlds add constraint worlds_pkey primary key (owner, id);
alter table public.worlds drop constraint if exists worlds_id_ok;
alter table public.worlds add constraint worlds_id_ok check (id ~ '^[a-z0-9]{1,16}$');

alter table public.worlds enable row level security;
revoke all on public.worlds from public, anon, authenticated;
grant select on public.worlds to authenticated;
grant insert (id, data, info), update (data, info, gone) on public.worlds to authenticated;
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

-- Keeps the number of worlds in bounds, and forgets the oldest deleted ones.
create or replace function public.room_for_world() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.owner::text, 0));
  if tg_op = 'INSERT' then
    delete from public.worlds w where w.owner = new.owner and w.gone and w.id not in (select g.id from public.worlds g where g.owner = new.owner and g.gone order by g.updated_at desc limit 50);
  end if;
  if (select count(*) from public.worlds w where w.owner = new.owner and not w.gone and w.id <> new.id) >= 20 then raise exception 'too many worlds'; end if;
  return new;
end $$;
revoke execute on function public.room_for_world() from public, anon, authenticated;
drop trigger if exists room_for_world on public.worlds;
create trigger room_for_world before insert on public.worlds for each row execute function public.room_for_world();
drop trigger if exists room_for_world_again on public.worlds;
create trigger room_for_world_again before update on public.worlds for each row when (old.gone and not new.gone) execute function public.room_for_world();

-- Deletes your account and your online worlds.
create or replace function public.delete_me() returns void language plpgsql security definer set search_path = '' as $$
begin if auth.uid() is not null then delete from auth.users where id = auth.uid(); end if; end $$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
