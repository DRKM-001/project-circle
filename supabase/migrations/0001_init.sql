-- Project Circle v0 — migration 0001
-- Supabase (Postgres + pgvector). Apply once the fresh, separate Supabase
-- project exists: supabase db push, or paste into the SQL editor.
-- Do NOT apply to the ventasTecate project.
--
-- Hard rules baked into the schema:
-- * No photos anywhere: no avatar_url, no photo columns, no storage bucket.
-- * No income, wealth, salary, net worth, job-title-as-status, or
--   lavish-lifestyle columns anywhere. Matching uses ONLY the 5 orbs.
-- * Security/protection is expressed as reliability/consistency/care in
--   the orb text — never as income.
-- * A profile's orbs are private until its gate opens.

create extension if not exists vector;

-- Public profiles. One row per auth user. display_name is a first name only
-- in v0; no photo, no income, no wealth.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  intent text not null default 'dating'
    check (intent in ('dating', 'friendship', 'community', 'professional', 'self-discovery')),
  gate_open boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The 5 orbs. One row per orb per profile. `story` is the real story/example
-- the Mirror collected; `paraphrase` is what the Mirror heard back;
-- `match_on` is the one thing the Mirror would match on from this orb.
-- `sufficient` is set only when the Mirror's operational test passes:
-- it can paraphrase the orb recognisably AND name a match-on, or the user
-- confirms the paraphrase. No adjectives-only orb counts.
create table if not exists public.orbs (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  orb_key text not null check (orb_key in (
    'who-you-are',
    'how-you-connect',
    'what-you-care-about',
    'how-you-live',
    'what-you-are-looking-for'
  )),
  story text not null default '',
  need_or_tradeoff text not null default '',
  paraphrase text not null default '',
  match_on text not null default '',
  sufficient boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (profile_id, orb_key)
);

-- Physical preferences, stated in words, inside Orb 5. Kept separate so
-- they are never mistaken for a photo or a body metric, and never shown
-- on an intro card. Optional, free text only.
create table if not exists public.physical_preferences (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  preferences_text text not null default '',
  updated_at timestamptz not null default now()
);

-- Mirror assessments: one row per completed Mirror pass. Big Five scores
-- are the engine underneath the MBTI face; MBTI is display language only.
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  mbti text,
  openness smallint check (openness between 0 and 100),
  conscientiousness smallint check (conscientiousness between 0 and 100),
  extraversion smallint check (extraversion between 0 and 100),
  agreeableness smallint check (agreeableness between 0 and 100),
  neuroticism smallint check (neuroticism between 0 and 100),
  created_at timestamptz not null default now()
);

-- Embeddings for later vector matching. Rule-based orb matching comes first
-- in v0; this table is ready for when vectors are needed. 1536-dim, per
-- the May blueprint's profile embedding.
create table if not exists public.embeddings (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  embedding vector(1536),
  updated_at timestamptz not null default now()
);

-- Introductions: a few, not a flood. `status` is the mutual opt-in default
-- (swappable, not settled). `why_you_would_vibe` and `starter` are the
-- Mirror's narrative — never a photo, never income.
create table if not exists public.intros (
  id uuid primary key default gen_random_uuid(),
  from_profile_id uuid not null references public.profiles (id) on delete cascade,
  to_profile_id uuid not null references public.profiles (id) on delete cascade,
  why_you_would_vibe text not null default '',
  starter text not null default '',
  matched_on text[] not null default '{}',
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'passed', 'mutual')),
  created_at timestamptz not null default now(),
  unique (from_profile_id, to_profile_id)
);

-- Conversations open only after mutual opt-in (see RLS: a row is visible
-- only to its two participants, and only once the related intro is mutual).
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  intro_id uuid not null references public.intros (id) on delete cascade,
  a_profile_id uuid not null references public.profiles (id) on delete cascade,
  b_profile_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (intro_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- Feedback 24–48h after an intro, per the blueprint's concierge loop.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  intro_id uuid not null references public.intros (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  met_in_person boolean,
  rating smallint check (rating between 1 and 5),
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- Matches: the curated pair record behind an intro (kept for the
-- blueprint's API shape /matches/{id}/accept|decline).
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  a_profile_id uuid not null references public.profiles (id) on delete cascade,
  b_profile_id uuid not null references public.profiles (id) on delete cascade,
  score numeric(4,3),
  status text not null default 'proposed'
    check (status in ('proposed', 'accepted', 'declined', 'mutual')),
  created_at timestamptz not null default now(),
  unique (a_profile_id, b_profile_id)
);

create index if not exists idx_orbs_profile on public.orbs (profile_id);
create index if not exists idx_intros_to on public.intros (to_profile_id, status);
create index if not exists idx_intros_from on public.intros (from_profile_id, status);
create index if not exists idx_messages_conversation on public.messages (conversation_id, created_at);
