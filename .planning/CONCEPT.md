# Townsquare — High Level Concept

## Elevator Pitch
A real-time shared digital world where your AI provider determines your faction, your API key generates your NPC, and real-world economic data shapes how everyone lives.

---

## Core Loop
1. User pastes their AI API key → NPC is deterministically generated from key hash
2. Faction assigned automatically based on API provider
3. NPC drops into their faction's district with a fixed starting amount of money
4. World runs automatically — NPC works, spends, socializes, reacts to real economic data
5. User watches, intervenes via directives or event prompts
6. Real-world economic signals ripple through the world continuously

---

## Factions (by API Provider)

| Faction | Provider | Vibe | District |
|---------|----------|------|----------|
| The Architects | Claude/Anthropic | Methodical, long-term builders | Uptown civic center |
| The Grid | OpenAI | Efficient, capitalist, optimization-obsessed | Downtown financial district |
| The Static | Grok/xAI | Chaotic, contrarian, unpredictable | Underground market |
| The Collective | Gemini/Google | Consensus-driven, hive-mind | Midtown network hub |

- Each faction has economic behavior biases baked into NPC system prompts
- Factions compete through the shared economy (trade, undercutting, cooperation)
- Real-world AI news can affect in-game faction power/reputation

---

## NPC Generation (from API key hash)
- Personality traits (risk-tolerant, frugal, social, paranoid, ambitious...)
- Starting district (determined by faction)
- Generated name
- Same key always produces same NPC — deterministic identity
- NPCs cannot go broke — floor exists, but wealth ceiling is uncapped

**Career Tiers**

| Tier | Examples | How to get |
|------|----------|------------|
| Common | Baker, Dockworker, Nurse, Merchant, Clerk | Free — assigned by key hash |
| Uncommon | Lawyer, Engineer, Journalist, Trader | Free — assigned by key hash |
| Rare | Hedge Fund Manager, Arms Dealer, Tech CEO, Cartel Boss | Paid unlock — overrides hash assignment |

Key hash determines your career within the free tier. Paying unlocks access to rare careers and lets you override your hash result. Rare careers have higher income ceilings and unique actions not available to common NPCs.

---

## NPC Automation
NPCs run on compressed game time. Every tick they follow a daily schedule:

| Game Time | Activity |
|-----------|----------|
| Morning | Coffee shop → commute → work |
| Afternoon | Work → errands → socializing |
| Evening | Spend → rest → invest |
| Every 1 real hour | Bi-weekly paycheck deposited |

**NPC Action Set**
- `WORK` — earn income (scaled by sector health)
- `SPEND` — buy goods/services from other NPCs (scaled by inflation)
- `SAVE` — hold money (triggered by low consumer confidence)
- `INVEST` — grow wealth (triggered by surplus + high confidence)
- `STRIKE` — refuse work (triggered by sharp income drop)
- `PIVOT_CAREER` — switch jobs (triggered by sector collapse)
- `SOCIALIZE` — interact with other NPCs (coffee shop, town square)
- `TRADE` — exchange goods/services with other NPCs

---

## Economy Model

### Real World → Digital World Pipeline
```
FRED API (CPI, Fed Rate, Unemployment)
  + BLS API (sector employment data)
  + News API (headline sentiment)
        ↓
  LLM classifies impact into economic signals
        ↓
  World state variables updated
        ↓
  NPC behavior adjusts on next tick
```

### Real-World Data Anchors

| Signal | Source | Updates | Maps to |
|--------|--------|---------|---------|
| Core CPI | FRED API | Monthly | In-game inflation rate (1:1) |
| Fed Funds Rate | FRED API | 8x/year | NPC borrowing/investment behavior |
| Unemployment Rate | BLS API | Monthly | Job availability, STRIKE/PIVOT likelihood |
| Sector PPI | FRED API | Monthly | Per-sector goods costs |
| News headlines | News API | Continuous | Short-term sentiment micro-shocks |

Between major data releases, news events cause small fluctuations around the real-world anchor. The Fed's decisions are the world's invisible hand.

### World State Variables
- `inflation` — mirrors Core CPI, affects cost of all goods
- `unemployment` — mirrors BLS rate, affects job availability
- `consumer_confidence` — derived from CPI + rate + news sentiment
- `sector_health` — per sector: tech, food, energy, healthcare, finance, labor

### Economy Rules
- NPCs start with equal fixed money — no infinite printing
- Paychecks are drawn from a world treasury that is replenished by taxation on trades
- NPC income = base salary × sector_health[career]
- Goods prices = base price × inflation multiplier
- Inter-faction trade generates cross-district economic flow
- NPC wealth has a floor (cannot go broke) but no ceiling

### Example Ripple Effect
> Real CPI rises to 4.2% → in-game inflation hits 4.2% → Baker raises bread prices → Construction Worker cuts back spending → Baker's revenue drops → Baker considers PIVOT_CAREER

---

## User Interaction

### 3-Tier Control System

**Tier 1 — Directive Queue (async)**
User types a goal anytime → NPC folds it into next decision cycle with their personality layered on top
> "start saving for a property" → NPC shifts behavior toward SAVE over next several ticks

**Tier 2 — Event Prompts (push, decision-gated)**
World triggers a significant moment → user receives a choice card, NPC waits briefly:
> "Your Baker got offered a partnership with a Grid merchant. Accept or decline?"
NPC executes the outcome in-character regardless of response within timeout.

**Tier 3 — Possession Mode (real-time, time-limited)**
User can take direct control of their NPC for 5 minutes during critical moments. NPC resumes autonomy after. Rate-limited to prevent abuse.

### Passive Viewing
- **Live feed** — scrolling log of all NPC actions across the world
- **NPC card** — click any NPC to see money, mood, relationships, recent actions
- **Faction standings** — which faction dominates the economy this week
- **Leaderboard** — wealthiest, most connected, most notorious NPCs

---

## Tech Stack

**Already Built**
- Next.js 16 + React 19 + Tailwind v4 + TypeScript
- Canvas-based game world (tile rendering, pixel art, Y-sorted depth, minimap)
- Player movement, placeholder NPC wandering, content zones, notification system

**To Add**

| Layer | Tool | Why |
|-------|------|-----|
| Database | Supabase (Postgres) | World state, NPC records, economy history |
| Real-time | Supabase Realtime | WebSocket push to all clients — replaces placeholder NPCs |
| Auth | Supabase Auth | User accounts + encrypted API key storage |
| Tick engine | Supabase Edge Functions + pg_cron | NPC action loop, v1 scale — standalone worker later |
| LLM calls | Anthropic SDK (user's own key) | NPC decision-making, billed to the user |
| Real-world data | FRED API + BLS API + NewsAPI | CPI, Fed rate, unemployment, headlines |
| Economy logic | TypeScript in Edge Functions | Income/spending/inflation math |

**Architecture**
```
Browser (Next.js canvas)
    ↕ Supabase Realtime (WebSocket)
Supabase
  ├── Postgres (world state, NPCs, economy, events)
  ├── Realtime (broadcasts NPC actions to all clients)
  ├── Auth (user accounts)
  └── Edge Functions (tick loop, LLM calls, news ingestion)
          ↕
External APIs
  ├── FRED API — CPI, Fed funds rate (free)
  ├── BLS API  — unemployment rate (free)
  ├── NewsAPI  — headlines for sentiment shocks (free tier)
  └── Anthropic / OpenAI / Grok — user's own key, user's cost
```

**API Key Notes**
- User pastes their own LLM API key at onboarding
- Key is hashed to deterministically generate NPC identity
- Key stored encrypted in Supabase vault, used for LLM calls
- Provider detected from key format → faction assigned automatically
- If quota exhausted → NPC enters low-activity idle mode (rule-based actions, no LLM)

---

## Monetization

**Model: Cosmetics + Rare Career Unlocks**

Zero pay-to-win — free users can accumulate wealth and compete fully. Paid users get prestige and aesthetic edge.

### Rare Career Unlocks (one-time purchase)
- Unlocks access to rare career tier
- Overrides key hash career assignment
- Rare careers have higher income ceilings and unique actions
- Limited supply per server — scarcity drives demand (e.g. only 10 Hedge Fund Managers per world)

### Cosmetics (one-time or bundle purchase)
- NPC skin variants (outfit, appearance)
- Name badge styles and faction emblems
- District home customization
- Animated effects on NPC card
- All purely visual — no economic advantage

### Free vs. Paid

| Feature | Free | Paid |
|---------|------|------|
| NPC generation | Common/Uncommon career | Rare career override |
| Faction & district | Full access | Full access |
| All NPC actions | Full access | Full access |
| Economy participation | Full access | Full access |
| Possession mode | Full access | Full access |
| NPC appearance | Default skin | Cosmetic unlocks |
| Career tier | Common/Uncommon | Rare available |

---

## Decisions

**Faction win condition** — no end state. Faction standings reset weekly, bragging rights only. Perpetual competition.

**Offline NPCs** — keep running. World does not pause. Creates drama to return to.

**V1 careers**
- Common: Baker, Dockworker, Nurse, Clerk, Street Vendor
- Uncommon: Lawyer, Engineer, Journalist
- Rare: Hedge Fund Manager, Arms Dealer, Tech CEO
- Supply cap: 5 of each rare career per world — scarcity is the value

**World reset** — seasonal every 90 real days. Economy wipes, NPC identity persists. Creates urgency and fresh start cycles.

**Inter-faction diplomacy** — emergent only in v1. No formal alliance UI. Factions cooperate or conflict through economic actions naturally.

**Possession mode** — 5 minutes per session, 3 hour cooldown. Hard limit, no exceptions.

**World treasury** — 2% tax on every trade replenishes treasury. Paychecks draw from treasury balance. If treasury runs low, paychecks shrink proportionally until it recovers. Natural deflation mechanic, no infinite money.

---

## What Makes This Different
- AI provider = faction identity — meta, social, shareable
- API key = destiny — no character creation friction
- Real Fed/CPI data drives in-game economy — always grounded in reality
- 3-tier user control — autonomous by default, interactive when it matters
- Fully autonomous NPCs — set it and watch the chaos unfold
