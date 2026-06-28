-- World events — economic signals ingested from external APIs
create table public.world_events (
  id           uuid primary key default gen_random_uuid(),
  source       text not null check (source in ('fred','bls','news')),
  event_type   text not null,
  summary      text not null,
  impact       jsonb not null default '{}',
  ingested_at  timestamptz not null default now()
);

alter table public.world_events enable row level security;

create policy "world events are publicly readable"
  on public.world_events for select
  using (true);

create index world_events_ingested_at_idx on public.world_events(ingested_at desc);
