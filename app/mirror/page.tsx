"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import OrbRing from "@/components/OrbRing";
import AvatarFigure from "@/components/AvatarFigure";
import { deriveAvatarTraits } from "@/lib/avatar";
import { ORBS, emptyOrbStates, gateOpen, sufficientCount, type OrbId, type OrbState } from "@/lib/orbs";
import { MIRROR_INTRO, type MirrorReply } from "@/lib/mirror";
import {
  ARRIVAL_QUESTIONS,
  EMPTY_ARRIVAL,
  arrivalReply,
  buildStoryLines,
  storyDepth,
  type ArrivalAnswers,
} from "@/lib/story";

const STORAGE_KEY = "project-circle-v0-orbs";
const ARRIVAL_KEY = "project-circle-v0-arrival";

interface ChatMsg {
  from: "mirror" | "you";
  text: string;
}

function loadStates(): Record<OrbId, OrbState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyOrbStates();
    const parsed = JSON.parse(raw) as Record<OrbId, OrbState>;
    const base = emptyOrbStates();
    for (const orb of ORBS) {
      if (parsed[orb.id]) base[orb.id] = { ...base[orb.id], ...parsed[orb.id] };
    }
    return base;
  } catch {
    return emptyOrbStates();
  }
}

function loadArrival(): { answers: ArrivalAnswers; step: number } {
  try {
    const raw = localStorage.getItem(ARRIVAL_KEY);
    if (!raw) return { answers: EMPTY_ARRIVAL, step: 0 };
    const parsed = JSON.parse(raw) as ArrivalAnswers;
    const answers: ArrivalAnswers = { ...EMPTY_ARRIVAL, ...parsed };
    const step = ARRIVAL_QUESTIONS.findIndex((q) => !answers[q.key].trim());
    return { answers, step: step === -1 ? 3 : step };
  } catch {
    return { answers: EMPTY_ARRIVAL, step: 0 };
  }
}

export default function MirrorPage() {
  const [states, setStates] = useState<Record<OrbId, OrbState>>(emptyOrbStates);
  const [loaded, setLoaded] = useState(false);
  const [currentId, setCurrentId] = useState<OrbId>(ORBS[0].id);
  const [chat, setChat] = useState<ChatMsg[]>([{ from: "mirror", text: MIRROR_INTRO }]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState<"draft" | "claude">("draft");
  const [arrival, setArrival] = useState<ArrivalAnswers>(EMPTY_ARRIVAL);
  const [arrivalStep, setArrivalStep] = useState(0);

  useEffect(() => {
    setStates(loadStates());
    const saved = loadArrival();
    setArrival(saved.answers);
    setArrivalStep(saved.step);
    if (saved.step < 3) {
      setChat([
        { from: "mirror", text: MIRROR_INTRO },
        { from: "mirror", text: ARRIVAL_QUESTIONS[saved.step].question },
      ]);
    } else {
      setChat([
        {
          from: "mirror",
          text: `Welcome back. Your story so far is above — let's keep building. ${ORBS[0].prompt}`,
        },
      ]);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
  }, [states, loaded]);

  useEffect(() => {
    if (loaded) localStorage.setItem(ARRIVAL_KEY, JSON.stringify(arrival));
  }, [arrival, loaded]);

  const current = ORBS.find((o) => o.id === currentId) ?? ORBS[0];
  const open = gateOpen(states);
  const count = sufficientCount(states);
  const arriving = arrivalStep < 3;
  const storyLines = useMemo(() => buildStoryLines(arrival, states), [arrival, states]);
  const depth = storyDepth(states);
  const avatarTraits = useMemo(() => {
    const allText = [
      arrival.why,
      arrival.lookingFor,
      arrival.experience,
      ...ORBS.flatMap((o) => states[o.id].answers),
    ].join(" ");
    return deriveAvatarTraits(allText);
  }, [arrival, states]);

  const orbChat = useMemo(() => chat, [chat]);

  async function sendAnswer() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");

    // Phase 1 — arriving. Three routing questions before any orb work.
    // The guide answers with understanding, then the story starts.
    if (arriving) {
      const key = ARRIVAL_QUESTIONS[arrivalStep].key;
      const next = { ...arrival, [key]: text };
      setArrival(next);
      setChat((c) => [...c, { from: "you", text }, { from: "mirror", text: arrivalReply(key, text) }]);
      const nextStep = arrivalStep + 1;
      setArrivalStep(nextStep);
      if (nextStep === 3) {
        setChat((c) => [
          ...c,
          {
            from: "mirror",
            text: `Thank you — I understand you better already, and your story has started above. Now, let's build YOU, orb by orb. ${ORBS[0].prompt}`,
          },
        ]);
        setCurrentId(ORBS[0].id);
      } else {
        setChat((c) => [...c, { from: "mirror", text: ARRIVAL_QUESTIONS[nextStep].question }]);
      }
      setSending(false);
      return;
    }

    // Phase 2 — orb by orb, as before.
    const answers = [...states[currentId].answers, text];
    setChat((c) => [...c, { from: "you", text }]);

    let reply: MirrorReply | null = null;
    try {
      const res = await fetch("/api/mirror", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orbId: currentId, answers }),
      });
      if (res.ok) reply = (await res.json()) as MirrorReply;
    } catch {
      reply = null;
    }

    if (!reply) {
      // Offline fallback: import the draft engine dynamically so the page
      // still works with no server round-trip.
      const { draftMirrorReply } = await import("@/lib/mirror");
      reply = draftMirrorReply(currentId, answers);
    }

    setMode(reply.mode);
    setChat((c) => [...c, { from: "mirror", text: reply!.text }]);
    setStates((s) => ({
      ...s,
      [currentId]: {
        ...s[currentId],
        answers,
        sufficient: reply!.sufficient,
        paraphrase: reply!.paraphrase,
        matchOn: reply!.matchOn,
      },
    }));
    setSending(false);
  }

  function startOrb(id: OrbId) {
    setCurrentId(id);
    const orb = ORBS.find((o) => o.id === id) ?? ORBS[0];
    setChat((c) => [...c, { from: "mirror", text: `Orb ${orb.number} — ${orb.name}. ${orb.prompt}` }]);
  }

  function confirmOrb(id: OrbId) {
    setStates((s) => ({ ...s, [id]: { ...s[id], confirmed: true } }));
  }

  function reset() {
    const fresh = emptyOrbStates();
    setStates(fresh);
    setArrival(EMPTY_ARRIVAL);
    setArrivalStep(0);
    setChat([
      { from: "mirror", text: MIRROR_INTRO },
      { from: "mirror", text: ARRIVAL_QUESTIONS[0].question },
    ]);
    setCurrentId(ORBS[0].id);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ARRIVAL_KEY);
  }

  if (!loaded) return <p className="text-sm text-sand">Loading the Mirror…</p>;

  return (
    <div className="space-y-5">
      <section className="flex items-center gap-4">
        <OrbRing states={states} activeId={currentId} />
        <div>
          <h1 className="font-serif text-2xl font-bold leading-tight text-cream">The Mirror</h1>
          <p className="mt-1 text-sm leading-relaxed text-sand">
            I&apos;m here to build your profile with you, and to find the core
            of who you really are.
          </p>
          <p className="mt-2 text-xs text-sand">
            {arriving
              ? `Arriving — question ${arrivalStep + 1} of 3`
              : `${count} of 5 orbs sufficient · ${mode === "claude" ? "Claude live" : "Draft mode — no AI key needed"}`}
          </p>
        </div>
      </section>

      {/* Your story so far — written from the first answer onward. */}
      <section className="rounded-2xl border border-line bg-card p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ember">Your story so far</h2>
        {storyLines.length === 0 ? (
          <p className="mt-2 text-sm leading-relaxed text-sand">
            Your story starts with your first answer. I&apos;ll write it as we
            go — basics first, deeper as I learn you — and you tell me when it
            sounds like you.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {storyLines.map((line) => (
              <li key={line.id} className="flex gap-2 text-sm leading-relaxed text-cream/90">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                <span>
                  {line.text}
                  {line.confirmed && <span className="ml-1 text-xs font-semibold text-sage"> — yes, that&apos;s me ✓</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        {depth >= 3 && (
          <p className="mt-3 border-t border-line pt-2 text-xs leading-relaxed text-sand">
            {depth} orbs in — the picture is getting clearer. The more you
            share, the deeper I can see you, and the more you&apos;ll trust the
            people I introduce you to.
          </p>
        )}
      </section>

      {/* Avatar — built from the story, not a photo. */}
      <section className="rounded-2xl border border-line bg-card p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ember">Your avatar</h2>
        <AvatarFigure traits={avatarTraits} />
      </section>

      {open ? (
        <section className="rounded-2xl border border-ember/40 bg-room p-4">
          <h2 className="font-semibold text-ember">The gate is open.</h2>
          <p className="mt-1 text-sm leading-relaxed text-cream/85">
            All five orbs are sufficient — I know you well enough to introduce
            you properly. That&apos;s the gate doing its job: it wasn&apos;t
            blocking you, it was protecting the intro.
          </p>
          <Link
            href="/intros"
            className="mt-3 block rounded-full bg-ember px-5 py-2.5 text-center text-sm font-semibold text-night hover:bg-emberdeep"
          >
            Meet your first 2–3 intros →
          </Link>
        </section>
      ) : (
        <section className="rounded-2xl border border-line bg-card p-4">
          <h2 className="text-sm font-semibold text-cream">The gate is still closed — and that&apos;s a friend.</h2>
          <p className="mt-1 text-sm leading-relaxed text-sand">
            It opens only when all five orbs are sufficient. No partial opens,
            no preview matches — a half-known profile makes bad intros.
          </p>
        </section>
      )}

      {!arriving && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-sand">Orbs</h2>
          {ORBS.map((orb) => {
            const st = states[orb.id];
            const active = orb.id === currentId;
            return (
              <button
                key={orb.id}
                onClick={() => startOrb(orb.id)}
                className={`w-full rounded-xl border p-3 text-left ${
                  active ? "border-ember bg-room" : "border-line bg-card"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-cream">
                    {orb.number}. {orb.name}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      st.sufficient ? "bg-ember text-night" : "bg-room text-sand ring-1 ring-line"
                    }`}
                  >
                    {st.sufficient ? "Sufficient ✓" : "Not yet"}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-sand">{orb.short}</span>
                {st.sufficient && st.paraphrase && (
                  <span className="mt-2 block rounded-lg bg-room p-2 text-sm leading-relaxed text-cream/90 ring-1 ring-line">
                    Mirror heard: {st.paraphrase}
                    <span className="mt-1 block text-xs text-sand">Would match on: {st.matchOn}</span>
                  </span>
                )}
              </button>
            );
          })}
          {ORBS.map((orb) => {
            const st = states[orb.id];
            if (!st.sufficient || st.confirmed) return null;
            return (
              <button
                key={`confirm-${orb.id}`}
                onClick={() => confirmOrb(orb.id)}
                className="w-full rounded-full border border-ember/50 bg-room px-4 py-2 text-sm font-semibold text-ember hover:bg-card"
              >
                Orb {orb.number} sounds like you? Yes, that&apos;s me ✓
              </button>
            );
          })}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-sand">
          {arriving
            ? `Arriving — ${ARRIVAL_QUESTIONS[arrivalStep].question}`
            : `Talking with the Mirror — Orb ${current.number}: ${current.name}`}
        </h2>
        <div className="space-y-3 rounded-2xl border border-line bg-card p-4">
          {orbChat.slice(-8).map((m, i) => (
            <div
              key={i}
              className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                m.from === "mirror" ? "bg-room text-cream/90 ring-1 ring-line" : "ml-auto bg-ember text-night"
              }`}
            >
              {m.text}
            </div>
          ))}
          {sending && <p className="text-sm italic text-sand">The Mirror is listening…</p>}
        </div>
        {!arriving && (
          <p className="text-xs leading-relaxed text-sand">
            Sufficient means: {current.sufficientMeans} Not enough: {current.notSufficient}
          </p>
        )}
        {arriving && (
          <p className="text-xs leading-relaxed text-sand">{ARRIVAL_QUESTIONS[arrivalStep].hint}</p>
        )}
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          placeholder={
            arriving
              ? "Tell me plainly — there's no wrong answer…"
              : "Tell me a real moment — a time, a place, a decision…"
          }
          className="w-full rounded-xl border border-line bg-card p-3 text-sm leading-relaxed text-cream placeholder:text-sand/60 outline-none focus:border-ember"
        />
        <button
          onClick={sendAnswer}
          disabled={!draft.trim() || sending}
          className="w-full rounded-full bg-ember px-5 py-3 text-sm font-semibold text-night disabled:opacity-40 hover:bg-emberdeep"
        >
          {sending ? "Listening…" : arriving ? "Answer" : "Tell the Mirror"}
        </button>
        <button onClick={reset} className="w-full text-center text-xs text-sand underline underline-offset-2">
          Start over (clears the demo orbs and arrival)
        </button>
      </section>
    </div>
  );
}
