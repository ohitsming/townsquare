-- User profiles extending Supabase Auth
create table public.user_profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  api_key_enc   text not null,
  api_provider  text not null check (api_provider in ('anthropic','openai','xai','google')),
  faction       text not null check (faction in ('architects','grid','static','collective')),
  created_at    timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

create policy "users can read own profile"
  on public.user_profiles for select
  using (auth.uid() = id);

create policy "users can update own profile"
  on public.user_profiles for update
  using (auth.uid() = id);
