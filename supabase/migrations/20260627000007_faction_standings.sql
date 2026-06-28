-- Faction standings — weekly snapshots, append-only
create table public.faction_standings (
  id          uuid primary key default gen_random_uuid(),
  week        date not null,
  faction     text not null check (faction in ('architects','grid','static','collective')),
  avg_wealth  numeric not null,
  npc_count   int not null,
  rank        int not null,
  unique (week, faction)
);

alter table public.faction_standings enable row level security;

create policy "faction standings are publicly readable"
  on public.faction_standings for select
  using (true);

create index faction_standings_week_idx on public.faction_standings(week desc);
