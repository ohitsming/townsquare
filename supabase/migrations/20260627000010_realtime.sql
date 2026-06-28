-- Enable Realtime broadcast on key tables
alter publication supabase_realtime add table public.npc_actions;
alter publication supabase_realtime add table public.npcs;
alter publication supabase_realtime add table public.world_state;
alter publication supabase_realtime add table public.faction_standings;
