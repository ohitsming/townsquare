-- Directives — user-submitted goals queued for their NPC
create table public.directives (
  id          uuid primary key default gen_random_uuid(),
  npc_id      uuid not null references public.npcs(id) on delete cascade,
  text        text not null,
  status      text not null default 'pending' check (status in ('pending','acknowledged','completed')),
  created_at  timestamptz not null default now()
);

alter table public.directives enable row level security;

create policy "users can read own directives"
  on public.directives for select
  using (
    auth.uid() = (select user_id from public.npcs where id = npc_id)
  );

create policy "users can insert own directives"
  on public.directives for insert
  with check (
    auth.uid() = (select user_id from public.npcs where id = npc_id)
  );

create index directives_npc_pending_idx on public.directives(npc_id, created_at)
  where status = 'pending';
