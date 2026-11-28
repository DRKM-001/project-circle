# Project Circle — v0

Personality-first introductions. No photos, no swiping, no income or wealth
in matching. The Mirror builds your profile by conversation, orb by orb;
the gate opens only when all five orbs are sufficient, and then you get a
few introductions, not a flood.

This is v0, in the workspace for verification. **Nothing has been pushed to
GitHub yet.** The target repo (for later) is `DRKM-001/project-circle`.

## What v0 is

- **Home (`/`)** — the idea in plain words, the five orbs, and the same-floor
  promise: matching uses only the core fundamentals, no income, no wealth,
  no lavish lifestyle, no photos.
- **The Mirror (`/mirror`)** — conversational onboarding. The Mirror tells
  you it's there to build your profile and find the core of who you really
  are. Tap an orb, answer with a real story, and the Mirror paraphrases
  what it heard and names one thing it would match on — or asks one more
  question. An orb is sufficient only when that test passes.
- **Intros (`/intros`)** — the first intro card: no photo, MBTI badge,
  Big Five rings, why-you'd-vibe, conversation starter, accept/pass.
  Accept/pass is mutual opt-in as a toggleable prototype default —
  swappable, not settled. The three sample people are fictional demo data.
- **Auth (`/auth`)** — Supabase Auth, passwordless: phone OTP + email
  magic link. Stubbed until Supabase is configured (see below).

## The five orbs (draft names — Greg: "feel right, adjust later")

1. Who you are — core personality, how you think and decide.
2. How you connect — closeness, conflict, what you need from someone.
3. What you care about — values, direction, non-negotiables.
4. How you live — energy, social rhythm, humour, everyday life.
5. What you're looking for — intent and pace, plus physical preferences
   stated in words (never a photo).

**Sufficient** = one real story/example plus a stated need or trade-off.
Not adjectives, not a bare MBTI letter. The gate opens **only** when all
five are sufficient — no partial opens. On opening, 2–3 intros (proposed
default).

## Hard rules

- **No photos anywhere** — no avatar, no image upload, no photo
  verification. Verification is phone / ID-only.
- **No income / wealth / lavish lifestyle in matching** — no income field,
  no wealth signals, no lifestyle flex. The Mirror redirects money talk to
  the underlying story. Security/protection is reliability, consistency
  and care — never income.
- **No money, no pricing** — money is off the table for this round.
- **The May blueprint is a grain of salt** (Markus's take). Its schema/API
  shape is reused where useful; it is not copied wholesale.

## Tech stack (locked for v0)

- Next.js App Router + TypeScript + Tailwind, mobile-first, web first.
- Supabase: Postgres, Auth, pgvector. Schema only in v0 — no live project
  yet. The user is creating a fresh, separate Supabase project. Do NOT use
  the ventasTecate project.
- Claude: Mirror conversation, orb sufficiency, intro stories. Wired via
  `ANTHROPIC_API_KEY` (server only). When unset, the Mirror runs in draft
  mode (on-device, scripted) and says so. No keys are committed anywhere.

## Run it

```bash
npm install
npm run dev
# open http://localhost:3000
```

Typecheck and build:

```bash
npm run typecheck
npm run build
```

## Configure Supabase (once the fresh project exists)

```bash
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
# optionally ANTHROPIC_API_KEY for live Claude (server only)
```

Then apply the migrations — see `supabase/README.md`:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
# or paste supabase/migrations/0001_init.sql then 0002_rls.sql
# into the SQL editor, in that order.
```

Enable phone OTP + email magic link under Authentication → Providers.
No social login in v0.

## File map

- `app/` — pages (`/`, `/mirror`, `/intros`, `/auth`) and `api/mirror/`
- `components/` — `OrbRing`, `BigFiveRings`, `IntroCard`
- `lib/` — `orbs.ts` (orb definitions + gate), `mirror.ts` (draft Mirror
  engine + sufficiency check), `intros.ts` (sample intros),
  `supabase.ts` (browser client, null-safe), `claude.ts` (server wiring)
- `supabase/migrations/` — `0001_init.sql` (tables, pgvector), `0002_rls.sql`
  (RLS: a user sees only their own orbs; another person's orbs are never
  readable; conversations open only after mutual opt-in)

## What v0 does NOT do (left out on purpose)

- No live Supabase project, no real auth sessions, no real Claude calls
  without a key — all stubbed/draft until the project and key exist.
- No circle-formation feature — the blueprint has no circle object and
  Greg hasn't decided how a circle forms yet.
- No trickle pace beyond the 2–3 at gate-opening; no messaging (conversations
  open only after mutual opt-in, schema-ready).
- No vector matching yet — matching starts rule-based on the five orbs;
  the `embeddings vector(1536)` table is ready for later.
- No push to GitHub, no branch/PR — code lives here until verified.
