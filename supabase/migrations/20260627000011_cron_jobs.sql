-- Scheduled cron jobs via pg_cron
-- Note: Edge Functions are invoked via HTTP — replace <PROJECT_REF> with your Supabase project ref

-- NPC tick: every 30 seconds
select cron.schedule(
  'npc-tick',
  '*/1 * * * *',  -- pg_cron minimum is 1 min; sub-minute ticking handled inside the function
  $$
    select net.http_post(
      url := 'https://<PROJECT_REF>.supabase.co/functions/v1/npc-tick',
      headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb
    );
  $$
);

-- Economic data ingestion: daily at 09:00 UTC
select cron.schedule(
  'ingest-economic-data',
  '0 9 * * *',
  $$
    select net.http_post(
      url := 'https://<PROJECT_REF>.supabase.co/functions/v1/ingest-economic-data',
      headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb
    );
  $$
);

-- Directive processing: every 5 minutes
select cron.schedule(
  'check-directives',
  '*/5 * * * *',
  $$
    select net.http_post(
      url := 'https://<PROJECT_REF>.supabase.co/functions/v1/check-directives',
      headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb
    );
  $$
);

-- Faction standings snapshot: every Monday at 00:00 UTC
select cron.schedule(
  'faction-standings-snapshot',
  '0 0 * * 1',
  $$
    select net.http_post(
      url := 'https://<PROJECT_REF>.supabase.co/functions/v1/faction-standings-snapshot',
      headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb
    );
  $$
);

-- Season rotation: check daily, increment if 90 days elapsed
select cron.schedule(
  'season-rotation',
  '0 0 * * *',
  $$
    update public.world_state
    set
      season       = season + 1,
      season_start = current_date,
      treasury     = 50000
    where id = 1
      and current_date >= season_start + interval '90 days';
  $$
);
