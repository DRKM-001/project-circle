"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ORBS, emptyOrbStates, gateOpen, sufficientCount, type OrbId, type OrbState } from "@/lib/orbs";
import { MIRROR_INTRO, type MirrorReply } from "@/lib/mirror";
import {
  ARRIVAL_QUESTIONS,
  EMPTY_ARRIVAL,
  arrivalReply,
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
      setChat([{ from: "mirror", text: "Welcome back — let's keep building." }]);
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
  const arrivalAnswered = arriving && arrival[ARRIVAL_QUESTIONS[arrivalStep].key].trim() !== "";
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
    setChat([]);
  }

  function goNext() {
    if (arriving) {
      if (!arrivalAnswered) return;
      const nextStep = arrivalStep + 1;
      if (nextStep === 3) {
        setArrivalStep(3);
        setCurrentId(ORBS[0].id);
        setChat((c) => [...c, { from: "mirror", text: "Got it — your story's started. Now we build YOU, orb by orb." }]);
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
  const lastTwo = chat.slice(-2);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Progress — a thin quiet line, not a paragraph. */}
      <section className="flex shrink-0 items-center gap-3">
        <div className="flex flex-1 gap-1">
          {ORBS.map((orb) => (
            <span
              key={orb.id}
              className={`h-1 flex-1 rounded-full ${states[orb.id].sufficient ? "bg-ember" : "bg-line"}`}
            />
          ))}
        </div>
        <span className="text-xs text-sand/70">{arriving ? "Arriving" : `${count} / 5`}</span>
      </section>

      {/* The screen itself — one page, no scroll. */}
      {showGate ? (
        <section className="mt-6 flex min-h-0 flex-1 flex-col justify-center">
          {open ? (
            <>
              <h2 className="font-serif text-3xl font-bold text-cream">Meet yourself.</h2>
              <p className="mt-3 text-base leading-relaxed text-sand">
                All five orbs are full. You know you now.
              </p>
              <Link
                href="/my-story"
                className="mt-6 block rounded-full bg-ember px-5 py-3.5 text-center text-base font-semibold text-night hover:bg-emberdeep"
              >
                Meet yourself →
              </Link>
            </>
          ) : (
            <>
              <h2 className="font-serif text-3xl font-bold text-cream">Not yet.</h2>
              <p className="mt-3 text-base leading-relaxed text-sand">
                {count} of 5 orbs — the gate opens when all five are full.
              </p>
              <button
                onClick={() => {
                  const next = ORBS.find((o) => !states[o.id].sufficient) ?? ORBS[0];
                  startOrb(next.id);
                }}
                className="mt-6 block w-full rounded-full bg-ember px-5 py-3.5 text-base font-semibold text-night hover:bg-emberdeep"
              >
                Back to the next orb →
              </button>
            </>
          )}
        </section>
      ) : arriving ? (
        <section className="mt-6 flex min-h-0 flex-1 flex-col">
          <h2 className="shrink-0 font-serif text-2xl font-bold leading-snug text-cream">
            {ARRIVAL_QUESTIONS[arrivalStep].question}
          </h2>

          {/* The Mirror's latest word — one bubble, not a chat log. */}
          <div className="mt-4 flex min-h-0 flex-1 flex-col justify-end space-y-2 overflow-hidden">
            {lastTwo.map((m, i) => (
              <div
                key={`${chat.length}-${i}`}
                className={`max-w-[92%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed ${
                  m.from === "mirror" ? "bg-card text-cream/90 ring-1 ring-line" : "ml-auto bg-ember text-night"
                }`}
              >
                {m.text}
              </div>
            ))}
            {sending && <p className="text-sm italic text-sand">Listening…</p>}
          </div>

          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder="Tell me plainly…"
            className="mt-3 w-full shrink-0 resize-none rounded-2xl border border-line bg-card p-3.5 text-[15px] leading-relaxed text-cream placeholder:text-sand/60 outline-none focus:border-ember"
          />
          <button
            onClick={sendAnswer}
            disabled={!draft.trim() || sending}
            className="mt-2 w-full shrink-0 rounded-full bg-ember px-5 py-3 text-base font-semibold text-night disabled:opacity-40 hover:bg-emberdeep"
          >
            {sending ? "Listening…" : "Answer"}
          </button>
        </section>
      ) : (
        <section className="mt-6 flex min-h-0 flex-1 flex-col">
          {currentState.sufficient ? (
            <>
              <p className="shrink-0 text-xs text-ember">✓ {current.name}</p>
              <p className="mt-2 font-serif text-xl italic leading-relaxed text-cream">
                &ldquo;{currentState.paraphrase}&rdquo;
              </p>
              {currentPieces.length > 0 && (
                <p className="mt-3 shrink-0 text-xs text-sand">
                  {currentPieces.map((pc) => pc.trait).join(" · ")}
                </p>
              )}
            </>
          ) : currentQuestion ? (
            <>
              <p className="shrink-0 text-xs text-sand">
                {current.name} · piece {currentPieces.length + 1} of {PIECES_FOR_SUFFICIENT}
              </p>
              <p className="mt-2 shrink-0 text-sm italic leading-relaxed text-sand">
                {currentQuestion.hypothesis}
              </p>
              <h2 className="mt-2 shrink-0 font-serif text-2xl font-bold leading-snug text-cream">
                {currentQuestion.question}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-2.5">
                <button
                  onClick={() => answerPole("A")}
                  className="rounded-2xl border border-line bg-card px-4 py-4 text-left text-base font-semibold text-cream hover:border-ember"
                >
                  {currentQuestion.poleA.label}
                </button>
                <button
                  onClick={() => answerPole("B")}
                  className="rounded-2xl border border-line bg-card px-4 py-4 text-left text-base font-semibold text-cream hover:border-ember"
                >
                  {currentQuestion.poleB.label}
                </button>
              </div>
            </>
          ) : null}

          {/* The Mirror's latest word — one bubble, not a chat log. */}
          <div className="mt-4 flex min-h-0 flex-1 flex-col justify-end space-y-2 overflow-hidden">
            {lastTwo.map((m, i) => (
              <div
                key={`${chat.length}-${i}`}
                className={`max-w-[92%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed ${
                  m.from === "mirror" ? "bg-card text-cream/90 ring-1 ring-line" : "ml-auto bg-ember text-night"
                }`}
              >
                {m.text}
              </div>
            ))}
            {sending && <p className="text-sm italic text-sand">Listening…</p>}
          </div>

          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={1}
            placeholder="Actually, it's more like…"
            className="mt-3 w-full shrink-0 resize-none rounded-2xl border border-line bg-card p-3.5 text-[15px] leading-relaxed text-cream placeholder:text-sand/60 outline-none focus:border-ember"
          />
          <button
            onClick={sendAnswer}
            disabled={!draft.trim() || sending}
            className="mt-2 w-full shrink-0 rounded-full bg-ember px-5 py-3 text-base font-semibold text-night disabled:opacity-40 hover:bg-emberdeep"
          >
            {sending ? "Listening…" : "Tell the Mirror"}
          </button>
        </section>
      )}

      {/* Pager — quiet. */}
      <section className="mt-3 flex shrink-0 items-center justify-between gap-2">
        <button
          onClick={goBack}
          disabled={!canGoBack}
          className="px-1 py-2 text-sm font-medium text-sand disabled:opacity-30 hover:text-cream"
        >
          ← Back
        </button>
        <button onClick={reset} className="px-1 py-2 text-xs text-sand/70 underline-offset-2 hover:underline">
          Start over
        </button>
        {nextLabel && (
          <button
            onClick={goNext}
            disabled={nextDisabled}
            className="rounded-full bg-ember px-5 py-2.5 text-sm font-semibold text-night disabled:opacity-30 hover:bg-emberdeep"
          >
            {nextLabel}
          </button>
        )}
      </section>
    </div>
  );
}
