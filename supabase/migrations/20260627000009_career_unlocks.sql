-- Career unlocks — rare career purchases (v2, table created for schema completeness)
create table public.career_unlocks (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.user_profiles(id) on delete cascade,
  career       text not null,
  stripe_ref   text,
  unlocked_at  timestamptz not null default now(),
  unique (user_id)
);

alter table public.career_unlocks enable row level security;

create policy "users can read own unlocks"
  on public.career_unlocks for select
  using (auth.uid() = user_id);
