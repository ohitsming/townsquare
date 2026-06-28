-- NPCs — one per user, permanent identity
create table public.npcs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.user_profiles(id) on delete cascade,
  name          text not null,
  career        text not null,
  career_tier   text not null default 'common' check (career_tier in ('common','uncommon','rare')),
  faction       text not null check (faction in ('architects','grid','static','collective')),
  district      text not null,
  personality   jsonb not null default '{}',
  money         numeric not null default 500 check (money >= 100),
  wx            float not null default 38,
  wy            float not null default 30,
  mood          text not null default 'content' check (mood in ('content','stressed','thriving','struggling')),
  last_action   text,
  last_tick_at  timestamptz,
  idle          boolean not null default false,
  created_at    timestamptz not null default now(),
  unique (user_id)
);

alter table public.npcs enable row level security;

create policy "npcs are publicly readable"
  on public.npcs for select
  using (true);

create policy "users can update own npc"
  on public.npcs for update
  using (auth.uid() = user_id);

create index npcs_faction_idx on public.npcs(faction);
create index npcs_idle_idx    on public.npcs(idle) where idle = false;

-- Enforce money floor
create or replace function enforce_money_floor()
returns trigger language plpgsql as $$
begin
  if new.money < 100 then
    new.money := 100;
  end if;
  return new;
end;
$$;

create trigger npc_money_floor
  before update on public.npcs
  for each row execute function enforce_money_floor();

-- Enforce rare career supply cap (5 per career per world)
create or replace function check_rare_career_cap()
returns trigger language plpgsql as $$
declare
  current_count int;
begin
  if new.career_tier = 'rare' then
    select count(*) into current_count
    from public.npcs
    where career = new.career and career_tier = 'rare';
    if current_count >= 5 then
      raise exception 'Rare career % is at capacity (5/5)', new.career;
    end if;
  end if;
  return new;
end;
$$;

create trigger rare_career_cap
  before insert or update on public.npcs
  for each row execute function check_rare_career_cap();
