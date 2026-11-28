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
  type ArrivalAnswers,
} from "@/lib/story";
import { nextQuestion, confirmPiece, PIECES_FOR_SUFFICIENT, type ConfirmedPiece } from "@/lib/questions";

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
  const [showGate, setShowGate] = useState(false);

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
  const orbIndex = ORBS.findIndex((o) => o.id === currentId);
  const open = gateOpen(states);
  const count = sufficientCount(states);
  const arriving = arrivalStep < 3;
  const storyLines = useMemo(() => buildStoryLines(arrival, states), [arrival, states]);
  const avatarTraits = useMemo(() => {
    const allText = [
      arrival.why,
      arrival.lookingFor,
      arrival.experience,
      ...ORBS.flatMap((o) => [
        ...states[o.id].answers,
        ...(states[o.id].pieces ?? []).map((pc) => `${pc.trait} ${pc.storyLine}`),
      ]),
    ].join(" ");
    return deriveAvatarTraits(allText);
  }, [arrival, states]);

  const arrivalAnswered = arriving && arrival[ARRIVAL_QUESTIONS[arrivalStep].key].trim() !== "";
  const lastStory = storyLines[storyLines.length - 1];
  const currentState = states[currentId];
  const currentPieces: ConfirmedPiece[] = currentState.pieces ?? [];
  const currentQuestion = !currentState.sufficient ? nextQuestion(currentId, currentPieces) : undefined;

  async function sendAnswer() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");

    // Phase 1 — arriving. Three routing questions before any orb work.
    // The guide answers with understanding. The user taps Next to move on —
    // one screen at a time, never a scroll.
    if (arriving) {
      const key = ARRIVAL_QUESTIONS[arrivalStep].key;
      const next = { ...arrival, [key]: text };
      setArrival(next);
      setChat((c) => [...c, { from: "you", text }, { from: "mirror", text: arrivalReply(key, text) }]);
      setSending(false);
      return;
    }

    // Phase 2 — orb by orb, one orb per screen.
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

  /** Tap a pole: lock the piece, teach the trait, write the story line. */
  function answerPole(poleId: "A" | "B") {
    if (arriving || showGate || !currentQuestion || sending) return;
    const piece = confirmPiece(currentQuestion, poleId);
    const pole = poleId === "A" ? currentQuestion.poleA : currentQuestion.poleB;
    const pieces = [...currentPieces, piece];
    const sufficient = pieces.length >= PIECES_FOR_SUFFICIENT;
    const paraphrase = pieces.map((pc) => pc.storyLine).join(" ");
    setChat((c) => [
      ...c,
      { from: "you", text: pole.label },
      { from: "mirror", text: `Yes — ${piece.trait.toLowerCase()} fits you. ${piece.knowledge}` },
    ]);
    setStates((st) => ({
      ...st,
      [currentId]: {
        ...st[currentId],
        pieces,
        sufficient,
        paraphrase,
        matchOn: st[currentId].matchOn || current.matchingRole,
      },
    }));
  }

  function startOrb(id: OrbId) {
    setCurrentId(id);
    setShowGate(false);
    const orb = ORBS.find((o) => o.id === id) ?? ORBS[0];
    setChat((c) => [...c, { from: "mirror", text: `Orb ${orb.number} — ${orb.name}. ${orb.prompt}` }]);
  }

  function goNext() {
    if (arriving) {
      if (!arrivalAnswered) return;
      const nextStep = arrivalStep + 1;
      if (nextStep === 3) {
        setArrivalStep(3);
        setCurrentId(ORBS[0].id);
        setChat((c) => [
          ...c,
          {
            from: "mirror",
            text: `Thank you — I understand you better already, and your story has started above. Now, let's build YOU, orb by orb. ${ORBS[0].prompt}`,
          },
        ]);
      } else {
        setArrivalStep(nextStep);
        setChat((c) => [...c, { from: "mirror", text: ARRIVAL_QUESTIONS[nextStep].question }]);
      }
      return;
    }
    if (showGate) return;
    if (!currentState.sufficient) return;
    if (orbIndex < ORBS.length - 1) {
      startOrb(ORBS[orbIndex + 1].id);
    } else {
      setShowGate(true);
    }
  }

  function goBack() {
    if (showGate) {
      setShowGate(false);
      return;
    }
    if (arriving) {
      if (arrivalStep === 0) return;
      const prev = arrivalStep - 1;
      setArrivalStep(prev);
      setChat((c) => [...c, { from: "mirror", text: ARRIVAL_QUESTIONS[prev].question }]);
      return;
    }
    if (orbIndex > 0) {
      startOrb(ORBS[orbIndex - 1].id);
    } else {
      // Back from the first orb returns to the last arrival question.
      setArrivalStep(2);
      setChat((c) => [...c, { from: "mirror", text: ARRIVAL_QUESTIONS[2].question }]);
    }
  }

  function confirmOrb(id: OrbId) {
    setStates((s) => ({ ...s, [id]: { ...s[id], confirmed: true } }));
  }

  function reset() {
    const fresh = emptyOrbStates();
    setStates(fresh);
    setArrival(EMPTY_ARRIVAL);
    setArrivalStep(0);
    setShowGate(false);
    setChat([
      { from: "mirror", text: MIRROR_INTRO },
      { from: "mirror", text: ARRIVAL_QUESTIONS[0].question },
    ]);
    setCurrentId(ORBS[0].id);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ARRIVAL_KEY);
  }

  if (!loaded) return <p className="text-sm text-sand">Loading the Mirror…</p>;

  const canGoBack = showGate || (arriving && arrivalStep > 0) || (!arriving && orbIndex > 0);
  const nextLabel = arriving
    ? arrivalStep === 2
      ? "Finish arriving →"
      : "Next →"
    : showGate
      ? ""
      : orbIndex === ORBS.length - 1
        ? "See the gate →"
        : "Next orb →";
  const nextDisabled = arriving ? !arrivalAnswered : showGate ? true : !currentState.sufficient;
  const screenTitle = arriving
    ? `Arriving — ${arrivalStep + 1} of 3`
    : showGate
      ? "The gate"
      : `Orb ${current.number} of 5 — ${current.name}`;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Header — compact, always visible. */}
      <section className="flex shrink-0 items-center gap-3">
        <OrbRing states={states} activeId={arriving ? undefined : currentId} size={52} />
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-xl font-bold leading-tight text-cream">The Mirror</h1>
          <p className="truncate text-xs text-sand">
            {arriving
              ? "Arriving — I want to know how to treat you."
              : `${count} of 5 orbs sufficient · ${mode === "claude" ? "Claude live" : "Draft mode"}`}
          </p>
        </div>
        {open && !showGate && (
          <button
            onClick={() => setShowGate(true)}
            className="shrink-0 rounded-full bg-ember px-3 py-1.5 text-xs font-semibold text-night"
          >
            Gate open →
          </button>
        )}
      </section>

      {/* Avatar + story strip — compact, always visible. */}
      <section className="mt-2 flex shrink-0 items-center gap-3 rounded-2xl border border-line bg-card p-2.5">
        <div className="shrink-0">
          <AvatarFigure traits={avatarTraits} size={64} showCaption={false} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ember">Your story so far</p>
          {lastStory ? (
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-cream/90">
              {lastStory.text}
              {lastStory.confirmed && <span className="text-xs font-semibold text-sage"> — yes, that&apos;s me ✓</span>}
            </p>
          ) : (
            <p className="mt-0.5 text-[13px] leading-snug text-sand">
              Your story starts with your first answer — basics first, deeper as I learn you.
            </p>
          )}
          {avatarTraits.length > 0 && (
            <p className="mt-0.5 truncate text-[11px] text-sand">
              Avatar: {avatarTraits.length} detail{avatarTraits.length > 1 ? "s" : ""} earned
            </p>
          )}
        </div>
      </section>

      {/* The screen itself — one page, no scroll. */}
      {showGate ? (
        <section className="mt-3 flex min-h-0 flex-1 flex-col justify-center rounded-2xl border border-ember/40 bg-room p-4">
          {open ? (
            <>
              <h2 className="font-serif text-xl font-bold text-ember">The gate is open.</h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/85">
                All five orbs are sufficient — I know you well enough to show
                you to yourself. First, meet YOU. Then, as you walk, you&apos;ll
                meet people one at a time — never a flood.
              </p>
              <Link
                href="/my-story"
                className="mt-4 block rounded-full bg-ember px-5 py-3 text-center text-sm font-semibold text-night hover:bg-emberdeep"
              >
                Meet yourself →
              </Link>
            </>
          ) : (
            <>
              <h2 className="font-serif text-xl font-bold text-cream">The gate is still closed — and that&apos;s a friend.</h2>
              <p className="mt-2 text-sm leading-relaxed text-sand">
                It opens only when all five orbs are sufficient. No partial
                opens, no preview matches — a half-known profile makes bad
                intros. {count} of 5 orbs sufficient so far.
              </p>
              <button
                onClick={() => {
                  const next = ORBS.find((o) => !states[o.id].sufficient) ?? ORBS[0];
                  startOrb(next.id);
                }}
                className="mt-4 block w-full rounded-full bg-ember px-5 py-3 text-sm font-semibold text-night hover:bg-emberdeep"
              >
                Back to the next orb →
              </button>
            </>
          )}
        </section>
      ) : (
        <section className="mt-3 flex min-h-0 flex-1 flex-col">
          <h2 className="shrink-0 text-sm font-semibold text-cream">{screenTitle}</h2>
          <p className="mt-0.5 shrink-0 truncate text-xs text-sand">
            {arriving ? ARRIVAL_QUESTIONS[arrivalStep].question : current.prompt}
          </p>

          {/* Conversation — last few messages only, no scroll. */}
          <div className="mt-2 flex min-h-0 flex-1 flex-col justify-end space-y-2 overflow-hidden">
            {chat.slice(-3).map((m, i) => (
              <div
                key={`${chat.length}-${i}`}
                className={`max-w-[92%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                  m.from === "mirror" ? "bg-card text-cream/90 ring-1 ring-line" : "ml-auto bg-ember text-night"
                }`}
              >
                {m.text}
              </div>
            ))}
            {sending && <p className="text-sm italic text-sand">The Mirror is listening…</p>}
          </div>

          {!arriving && (
            <div className="mt-2 flex shrink-0 items-center justify-center gap-2">
              {ORBS.map((orb) => {
                const st = states[orb.id];
                return (
                  <button
                    key={orb.id}
                    onClick={() => startOrb(orb.id)}
                    aria-label={`Orb ${orb.number}: ${orb.name}`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                      orb.id === currentId
                        ? "bg-ember text-night"
                        : st.sufficient
                          ? "bg-room text-ember ring-1 ring-ember/50"
                          : "bg-card text-sand ring-1 ring-line"
                    }`}
                  >
                    {orb.number}
                  </button>
                );
              })}
            </div>
          )}

          {!arriving && !currentState.sufficient && currentQuestion && (
            <div className="mt-2 shrink-0 rounded-2xl border border-ember/40 bg-room p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ember">
                Piece {currentPieces.length + 1} of {PIECES_FOR_SUFFICIENT}
              </p>
              <p className="mt-1 text-xs italic leading-relaxed text-sand">{currentQuestion.hypothesis}</p>
              <p className="mt-1 text-sm font-semibold leading-snug text-cream">{currentQuestion.question}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => answerPole("A")}
                  className="rounded-xl border border-line bg-card px-3 py-2.5 text-sm font-semibold text-cream hover:border-ember"
                >
                  {currentQuestion.poleA.label}
                </button>
                <button
                  onClick={() => answerPole("B")}
                  className="rounded-xl border border-line bg-card px-3 py-2.5 text-sm font-semibold text-cream hover:border-ember"
                >
                  {currentQuestion.poleB.label}
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-sand">
                Not quite either? Tell me below — “actually, it’s more like…”
              </p>
            </div>
          )}

          {!arriving && currentState.sufficient && (
            <div className="mt-2 shrink-0 rounded-2xl border border-ember/40 bg-room p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ember">Orb complete ✓</p>
              <p className="mt-1 text-sm leading-relaxed text-cream/90">{currentState.paraphrase}</p>
              {currentPieces.length > 0 && (
                <p className="mt-1 text-xs text-sand">
                  Locked pieces: {currentPieces.map((pc) => pc.trait).join(" · ")}
                </p>
              )}
            </div>
          )}

          {!arriving && currentState.sufficient && !currentState.confirmed && (
            <button
              onClick={() => confirmOrb(currentId)}
              className="mt-2 w-full shrink-0 rounded-full border border-ember/50 bg-room px-4 py-2 text-sm font-semibold text-ember hover:bg-card"
            >
              This sounds like you? Yes, that&apos;s me ✓
            </button>
          )}

          <p className="mt-2 shrink-0 truncate text-[11px] text-sand">
            {arriving
              ? ARRIVAL_QUESTIONS[arrivalStep].hint
              : currentState.sufficient
                ? `Mirror heard: ${currentState.paraphrase ?? ""}`
                : `Sufficient means: ${current.sufficientMeans}`}
          </p>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder={
              arriving
                ? "Tell me plainly — there's no wrong answer…"
                : "Actually, it's more like… (or tap a side above)"
            }
            className="mt-1 w-full shrink-0 resize-none rounded-xl border border-line bg-card p-3 text-sm leading-relaxed text-cream placeholder:text-sand/60 outline-none focus:border-ember"
          />
          <button
            onClick={sendAnswer}
            disabled={!draft.trim() || sending}
            className="mt-2 w-full shrink-0 rounded-full bg-ember px-5 py-2.5 text-sm font-semibold text-night disabled:opacity-40 hover:bg-emberdeep"
          >
            {sending ? "Listening…" : arriving ? "Answer" : "Tell the Mirror"}
          </button>
        </section>
      )}

      {/* Pager — Back / Next, always on screen. */}
      <section className="mt-2 flex shrink-0 items-center justify-between gap-2">
        <button
          onClick={goBack}
          disabled={!canGoBack}
          className="rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold text-cream disabled:opacity-30"
        >
          ← Back
        </button>
        <Link href="/foundations" className="text-xs text-sand underline underline-offset-2">
          Foundations
        </Link>
        {nextLabel && (
          <button
            onClick={goNext}
            disabled={nextDisabled}
            className="rounded-full bg-ember px-4 py-2 text-sm font-semibold text-night disabled:opacity-30 hover:bg-emberdeep"
          >
            {nextLabel}
          </button>
        )}
        <button onClick={reset} className="text-xs text-sand underline underline-offset-2">
          Start over
        </button>
      </section>
    </div>
  );
}
