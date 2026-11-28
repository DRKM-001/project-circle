-- Project Circle v0 — migration 0002: Row Level Security
-- Principle: a user sees only their own orbs, profile and preferences
-- until their gate opens. After the gate opens they see their own intros.
-- Another person's orbs are NEVER visible — intros carry only the Mirror's
-- narrative (why you'd vibe + a starter), never the other person's raw
-- orb text. No income or photo columns exist to leak, by design.

alter table public.profiles enable row level security;
alter table public.orbs enable row level security;
alter table public.physical_preferences enable row level security;
alter table public.assessments enable row level security;
alter table public.embeddings enable row level security;
alter table public.intros enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.feedback enable row level security;
alter table public.matches enable row level security;

-- Profiles: a user reads/updates only their own row.
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Profiles, public read of first_name + intent ONLY for people you have a
-- mutual intro with is handled at the API layer in v0; the table policy
-- below intentionally allows no cross-user reads. Intro cards are served
-- from the intros table, not from profiles.
-- (No second policy: keep the default deny for other users.)

-- Orbs: own rows only, always. Nobody else's orbs are ever readable.
drop policy if exists "own orbs" on public.orbs;
create policy "own orbs" on public.orbs
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Physical preferences: own row only.
drop policy if exists "own physical preferences" on public.physical_preferences;
create policy "own physical preferences" on public.physical_preferences
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Assessments + embeddings: own rows only.
drop policy if exists "own assessments" on public.assessments;
create policy "own assessments" on public.assessments
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

drop policy if exists "own embeddings" on public.embeddings;
create policy "own embeddings" on public.embeddings
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Intros: visible to the recipient (to_profile_id) and the sender.
-- The intro carries only the Mirror's narrative, not the other person's orbs.
drop policy if exists "intro participants read" on public.intros;
create policy "intro participants read" on public.intros
  for select using (auth.uid() = to_profile_id or auth.uid() = from_profile_id);

-- Conversations: only the two participants, and only once the intro is mutual.
drop policy if exists "conversation participants" on public.conversations;
create policy "conversation participants" on public.conversations
  for select using (
    (auth.uid() = a_profile_id or auth.uid() = b_profile_id)
    and exists (
      select 1 from public.intros i
      where i.id = conversations.intro_id and i.status = 'mutual'
    )
  );

-- Messages: only participants of the conversation.
drop policy if exists "message participants" on public.messages;
create policy "message participants" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and (auth.uid() = c.a_profile_id or auth.uid() = c.b_profile_id)
    )
  );
drop policy if exists "message send" on public.messages;
create policy "message send" on public.messages
  for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id
        and (auth.uid() = c.a_profile_id or auth.uid() = c.b_profile_id)
    )
  );

-- Feedback: own rows only.
drop policy if exists "own feedback" on public.feedback;
create policy "own feedback" on public.feedback
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Matches: visible to either participant.
drop policy if exists "match participants read" on public.matches;
create policy "match participants read" on public.matches
  for select using (auth.uid() = a_profile_id or auth.uid() = b_profile_id);
