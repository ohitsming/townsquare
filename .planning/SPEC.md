# Townsquare — Technical Spec

> Reference: CONCEPT.md for product decisions. This doc covers v1 implementation only.

---

## V1 Scope

Build the minimum playable world:
- Onboarding: API key → NPC generation → faction assignment
- Autonomous NPC tick loop (WORK, SPEND, SAVE actions only in v1)
- Real-world economy anchor (FRED CPI + Fed rate, polled daily)
- Live feed of NPC actions visible to all users
- Real-time NPC movement synced across clients via Supabase Realtime
- Directive queue (Tier 1 user control)
- Basic NPC card (money, career, faction, recent actions)
- Faction standings leaderboard

Deferred to v2: Possession mode, event prompts, cosmetics store, rare career purchase flow, BLS/NewsAPI integration, inter-faction trade, relationships.

---

## Stack

| Layer | Tool |
|-------|------|
| Frontend | Next.js 16, React 19, Tailwind v4, TypeScript |
| Rendering | HTML Canvas (already built) |
| Database | Supabase Postgres |
| Real-time | Supabase Realtime (WebSocket) |
| Auth | Supabase Auth (email/magic link) |
| Tick engine | Supabase Edge Functions + pg_cron |
| LLM | User's own API key (Anthropic SDK / OpenAI SDK) |
| Economic data | FRED API (free, no auth) |
| Payments | Stripe (v2 — deferred) |

---

## Database Schema

See `SCHEMA.sql` for full SQL. Tables:

### `user_profiles`
Extends Supabase Auth `users`. One row per user.
```
id            uuid PK (= auth.users.id)
api_key_enc   text        -- encrypted via Supabase Vault
api_provider  text        -- 'anthropic' | 'openai' | 'xai' | 'google'
faction       text        -- 'architects' | 'grid' | 'static' | 'collective'
created_at    timestamptz
```

### `npcs`
One row per user. NPC identity is permanent.
```
id            uuid PK
user_id       uuid FK → user_profiles.id
name          text
career        text
career_tier   text        -- 'common' | 'uncommon' | 'rare'
faction       text
district      text
personality   jsonb       -- { risk_tolerance, frugality, sociability, ambition }
money         numeric     -- current balance, floor = 100
wx            float       -- world tile X position
wy            float       -- world tile Y position
mood          text        -- 'content' | 'stressed' | 'thriving' | 'struggling'
last_action   text
last_tick_at  timestamptz
idle          boolean     -- true when API key quota exhausted
created_at    timestamptz
```

### `world_state`
Single row. Updated by economic data ingestion.
```
id                  int PK default 1
inflation           numeric   -- mirrors Core CPI (e.g. 3.2)
fed_rate            numeric   -- Fed funds rate
unemployment        numeric   -- BLS unemployment rate
consumer_confidence numeric   -- derived: 100 - (inflation*5) - (unemployment*3)
sector_health       jsonb     -- { tech, food, energy, healthcare, finance, labor }
season              int       -- 1-4, increments every 90 days
season_start        date
updated_at          timestamptz
```

### `npc_actions`
Append-only action log. Powers the live feed.
```
id          uuid PK
npc_id      uuid FK → npcs.id
action      text      -- 'WORK' | 'SPEND' | 'SAVE' | 'INVEST' | 'STRIKE' | 'PIVOT_CAREER' | 'SOCIALIZE' | 'TRADE'
detail      text      -- human-readable description ("bought bread from Marcus for $12")
amount      numeric   -- money delta (positive = earned, negative = spent)
tick_at     timestamptz
```

### `directives`
User-submitted goals queued for NPC.
```
id          uuid PK
npc_id      uuid FK → npcs.id
text        text      -- raw user input
status      text      -- 'pending' | 'acknowledged' | 'completed'
created_at  timestamptz
```

### `faction_standings`
Weekly snapshot. Inserted by cron, never updated.
```
id          uuid PK
week        date      -- Monday of the week
faction     text
avg_wealth  numeric
npc_count   int
rank        int
```

### `world_events`
Economic events ingested from external APIs.
```
id          uuid PK
source      text      -- 'fred' | 'bls' | 'news'
event_type  text      -- 'cpi_release' | 'rate_decision' | 'headline'
summary     text      -- LLM-generated plain English summary
impact      jsonb     -- { inflation_delta, sector_impacts: {...} }
ingested_at timestamptz
```

---

## Edge Functions

### `npc-tick` (every 30 seconds via pg_cron)
For each non-idle NPC:
1. Read NPC state + world state
2. Determine action based on rules engine (no LLM in v1 tick — rule-based only)
3. Execute action (update `npcs.money`, insert into `npc_actions`)
4. Broadcast updated NPC state to Realtime channel

Rules engine (v1):
```
if money < 300 AND sector_health[career] > 0.5  → WORK
if money > 600 AND consumer_confidence > 60      → SPEND (random nearby NPC)
if consumer_confidence < 40                      → SAVE
if sector_health[career] < 0.3                   → PIVOT_CAREER
default                                          → WORK
```

LLM used only to generate `detail` text (the human-readable feed line). One call per action, cheap.

### `ingest-economic-data` (daily at 09:00 UTC)
1. Fetch Core CPI from FRED API (`CPILFESL` series)
2. Fetch Fed funds rate from FRED API (`FEDFUNDS` series)
3. Derive `consumer_confidence` and `sector_health` from deltas
4. Update `world_state`
5. Insert into `world_events`
6. Broadcast `world:economy` Realtime event

### `check-directives` (every 5 minutes via pg_cron)
1. Pull oldest pending directive per NPC
2. Pass to LLM with NPC personality + world state context
3. Translate into action modifier for next tick
4. Update directive status to `acknowledged`

### `faction-standings-snapshot` (weekly, Monday 00:00 UTC)
Aggregate avg wealth per faction, insert into `faction_standings`.

---

## Realtime Channels

| Channel | Event | Payload |
|---------|-------|---------|
| `world:feed` | `npc_action` | `{ npc_id, name, faction, action, detail, amount }` |
| `world:economy` | `state_update` | full `world_state` row |
| `npc:{id}` | `position_update` | `{ wx, wy, mood }` |
| `faction:standings` | `weekly_update` | faction standings array |

NPC position updates broadcast every tick (30s). Feed events broadcast on every action insert via Postgres trigger → Realtime.

---

## Next.js API Routes

### `POST /api/onboard`
- Body: `{ api_key: string }`
- Detect provider from key prefix (`sk-ant-` = anthropic, `sk-` = openai, `xai-` = xai, `AIza` = google)
- Hash key → seed → deterministic NPC generation (name, career, personality)
- Encrypt key, store in `user_profiles`
- Insert NPC into `npcs`
- Return NPC details

### `POST /api/directive`
- Auth required
- Body: `{ text: string }`
- Insert into `directives` with status `pending`
- Return `{ id, status }`

### `GET /api/npc/[id]`
- Public
- Return NPC card data: money, career, faction, mood, last 10 actions

### `GET /api/world/state`
- Public
- Return current `world_state` row

### `GET /api/feed`
- Public
- Return last 50 rows from `npc_actions` joined with `npcs`

### `GET /api/factions/standings`
- Public
- Return current week standings

---

## NPC Generation (deterministic)

```typescript
function generateNPC(apiKey: string): NPCDefinition {
  const seed = hashKey(apiKey) // djb2 or similar
  const rng  = seededRandom(seed)

  const commonCareers   = ['Baker','Dockworker','Nurse','Clerk','Street Vendor']
  const uncommonCareers = ['Lawyer','Engineer','Journalist']
  // rare careers only available via paid unlock, not generated here

  const allFree = [...commonCareers, ...uncommonCareers]
  const career  = allFree[Math.floor(rng() * allFree.length)]
  const tier    = uncommonCareers.includes(career) ? 'uncommon' : 'common'

  return {
    name: generateName(rng),
    career,
    tier,
    personality: {
      risk_tolerance:  rng(),   // 0–1
      frugality:       rng(),
      sociability:     rng(),
      ambition:        rng(),
    },
    money: 500,  // everyone starts equal
  }
}
```

---

## Frontend Components Needed

| Component | Description |
|-----------|-------------|
| `OnboardingModal` | API key input, NPC reveal, faction announcement |
| `LiveFeed` | Scrolling action log, subscribes to `world:feed` |
| `NPCCard` | Popup on NPC click — money, career, mood, recent actions |
| `FactionHUD` | Top bar showing faction standings |
| `EconomyTicker` | Inflation, unemployment, consumer confidence readout |
| `DirectiveInput` | Text input to queue a directive for your NPC |
| `GameCanvas` | Already built — needs Realtime NPC position sync |

---

## Key Constraints

- NPC money floor: `100` — enforced in `npc-tick` before committing
- Rare career supply cap: 5 per career per world — checked at unlock time
- World treasury tax: 2% on every TRADE action, stored in `world_state.treasury`
- Season length: 90 days — `world_state.season` increments via cron, triggers economy reset
- API key never leaves the server — all LLM calls made from Edge Functions only
