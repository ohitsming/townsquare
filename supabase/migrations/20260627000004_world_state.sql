-- World state — single row, updated by economic data ingestion
create table public.world_state (
  id                  int primary key default 1 check (id = 1),
  inflation           numeric not null default 3.2,
  fed_rate            numeric not null default 5.25,
  unemployment        numeric not null default 4.1,
  consumer_confidence numeric not null default 55,
  sector_health       jsonb not null default '{
    "tech": 0.7,
    "food": 0.6,
    "energy": 0.5,
    "healthcare": 0.8,
    "finance": 0.6,
    "labor": 0.65
  }',
  treasury            numeric not null default 50000,
  season              int not null default 1,
  season_start        date not null default current_date,
  updated_at          timestamptz not null default now()
);

-- Seed the single world state row
insert into public.world_state default values;

alter table public.world_state enable row level security;

create policy "world state is publicly readable"
  on public.world_state for select
  using (true);

-- Keep updated_at current
create or replace function update_world_state_timestamp()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger world_state_updated_at
  before update on public.world_state
  for each row execute function update_world_state_timestamp();
