-- Leaf Me Alone — the shared garden
--
-- Run this once in your Supabase project: Dashboard -> SQL Editor -> New query,
-- paste the whole file, Run. It makes one table and the rules that let a visitor
-- add a plant and read the garden, and nothing else.

create table if not exists public.garden_plants (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  nick       text,
  seed       bigint,
  body       jsonb not null
);

-- newest first, which is how the game reads them
create index if not exists garden_plants_created_at_idx
  on public.garden_plants (created_at desc);

-- A plant is one outline per organ plus a few settings. A sculpted plant comes to
-- about 7 KB; the cap leaves room and stops anyone from posting something large.
alter table public.garden_plants
  drop constraint if exists garden_plants_sane;
alter table public.garden_plants
  add constraint garden_plants_sane check (
    length(body::text) <= 40000
    and (nick is null or length(nick) <= 20)
    and (seed is null or (seed >= 0 and seed <= 4294967295))
  );

-- Row level security: without a policy, nothing is allowed at all.
alter table public.garden_plants enable row level security;

drop policy if exists "anyone may read the garden"  on public.garden_plants;
drop policy if exists "anyone may plant"            on public.garden_plants;

create policy "anyone may read the garden"
  on public.garden_plants for select
  to anon, authenticated
  using (true);

create policy "anyone may plant"
  on public.garden_plants for insert
  to anon, authenticated
  with check (true);

-- The policies above say what a visitor may do; these grants are what lets the Data API
-- see the table at all. Only this one table is exposed, so nothing else you create later
-- is reachable -- which is why the project's "Grant API access to new tables
-- automatically" switch should stay off.
grant usage on schema public to anon, authenticated;
grant select, insert on public.garden_plants to anon, authenticated;

-- No update and no delete policy, so a visitor cannot change or remove
-- anybody's plant, their own included. You can still do both from the
-- dashboard, which does not go through these rules.

-- Tidying, should you ever need it:
--   delete from public.garden_plants where id = 123;          -- one plant
--   delete from public.garden_plants where created_at < now() - interval '30 days';
