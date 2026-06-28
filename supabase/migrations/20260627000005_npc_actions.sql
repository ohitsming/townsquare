-- NPC actions — append-only log, powers the live feed
create table public.npc_actions (
  id        uuid primary key default gen_random_uuid(),
  npc_id    uuid not null references public.npcs(id) on delete cascade,
  action    text not null check (action in (
    'WORK','SPEND','SAVE','INVEST','STRIKE','PIVOT_CAREER','SOCIALIZE','TRADE'
  )),
  detail    text not null,
  amount    numeric not null default 0,
  tick_at   timestamptz not null default now()
);

alter table public.npc_actions enable row level security;

create policy "npc actions are publicly readable"
  on public.npc_actions for select
  using (true);

create index npc_actions_tick_at_idx on public.npc_actions(tick_at desc);
create index npc_actions_npc_id_idx  on public.npc_actions(npc_id, tick_at desc);
