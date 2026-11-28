# Supabase — Project Circle v0

Migrations live in `migrations/`. Apply them once the fresh, separate
Supabase project exists. Do NOT apply them to the ventasTecate project.

## Apply

Option A — Supabase CLI (from this directory, once linked):

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

Option B — SQL editor: paste `migrations/0001_init.sql`, run it, then
paste `migrations/0002_rls.sql` and run it.

## What the schema enforces

- `profiles` — first name only, intent, `gate_open`. No photo, no income.
- `orbs` — one row per orb per profile: story, need/trade-off, paraphrase,
  match-on, sufficient. Orb 5's physical preferences live in the separate
  `physical_preferences` table (words only, never shown on an intro card).
- `assessments` — MBTI as display language; Big Five scores are the engine.
- `embeddings` — `vector(1536)`, ready for later vector matching.
- `intros` / `matches` / `conversations` / `messages` / `feedback` —
  intros carry only the Mirror's narrative, never the other person's orbs.
  Conversations open only after mutual opt-in.
- RLS (0002): a user reads only their own orbs, profile and preferences.
  Another person's orbs are never readable. Intro cards are served from
  the `intros` table, not from profiles.

## Auth

Supabase Auth, passwordless: phone OTP + email magic link. Enable both
under Authentication → Providers in the dashboard. No social login in v0.
