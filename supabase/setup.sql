-- Cloudwick: accounts and online saves. Safe to run more than once.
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

-- Deletes your account and your online world.
create or replace function public.delete_me() returns void language plpgsql security definer set search_path = '' as $$
begin if auth.uid() is not null then delete from auth.users where id = auth.uid(); end if; end $$;

revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
