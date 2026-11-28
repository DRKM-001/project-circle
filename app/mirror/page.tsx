"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import OrbRing from "@/components/OrbRing";
import { ORBS, emptyOrbStates, gateOpen, sufficientCount, type OrbId, type OrbState } from "@/lib/orbs";
import { MIRROR_INTRO, type MirrorReply } from "@/lib/mirror";

const STORAGE_KEY = "project-circle-v0-orbs";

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

export default function MirrorPage() {
  const [states, setStates] = useState<Record<OrbId, OrbState>>(emptyOrbStates);
  const [loaded, setLoaded] = useState(false);
  const [currentId, setCurrentId] = useState<OrbId>(ORBS[0].id);
  const [chat, setChat] = useState<ChatMsg[]>([{ from: "mirror", text: MIRROR_INTRO }]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState<"draft" | "claude">("draft");

  useEffect(() => {
    setStates(loadStates());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
  }, [states, loaded]);

  const current = ORBS.find((o) => o.id === currentId) ?? ORBS[0];
  const open = gateOpen(states);
  const count = sufficientCount(states);

  const orbChat = useMemo(
    () => chat,
    [chat]
  );

  async function sendAnswer() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");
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

  function reset() {
    const fresh = emptyOrbStates();
    setStates(fresh);
    setChat([{ from: "mirror", text: MIRROR_INTRO }]);
    setCurrentId(ORBS[0].id);
    localStorage.removeItem(STORAGE_KEY);
  }

  if (!loaded) return <p className="text-sm text-neutral-500">Loading the Mirror…</p>;

  return (
    <div className="space-y-5">
      <section className="flex items-center gap-4">
        <OrbRing states={states} activeId={currentId} />
        <div>
          <h1 className="font-serif text-2xl font-bold leading-tight">The Mirror</h1>
          <p className="mt-1 text-sm leading-relaxed text-neutral-600">
            I&apos;m here to build your profile with you, and to find the core
            of who you really are.
          </p>
          <p className="mt-2 text-xs text-neutral-500">
            {count} of 5 orbs sufficient · {mode === "claude" ? "Claude live" : "Draft mode — no AI key needed"}
          </p>
        </div>
      </section>

      {open ? (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <h2 className="font-semibold text-emerald-800">The gate is open.</h2>
          <p className="mt-1 text-sm leading-relaxed text-emerald-900/80">
            All five orbs are sufficient — I know you well enough to introduce
            you properly. That&apos;s the gate doing its job: it wasn&apos;t
            blocking you, it was protecting the intro.
          </p>
          <Link
            href="/intros"
            className="mt-3 block rounded-full bg-emerald-600 px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Meet your first 2–3 intros →
          </Link>
        </section>
      ) : (
        <section className="rounded-2xl border border-neutral-200 bg-white p-4">
          <h2 className="text-sm font-semibold">The gate is still closed — and that&apos;s a friend.</h2>
          <p className="mt-1 text-sm leading-relaxed text-neutral-600">
            It opens only when all five orbs are sufficient. No partial opens,
            no preview matches — a half-known profile makes bad intros.
          </p>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Orbs</h2>
        {ORBS.map((orb) => {
          const st = states[orb.id];
          const active = orb.id === currentId;
          return (
            <button
              key={orb.id}
              onClick={() => startOrb(orb.id)}
              className={`w-full rounded-xl border p-3 text-left ${
                active ? "border-emerald-600 bg-emerald-50" : "border-neutral-200 bg-white"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {orb.number}. {orb.name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    st.sufficient ? "bg-emerald-600 text-white" : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  {st.sufficient ? "Sufficient ✓" : "Not yet"}
                </span>
              </span>
              <span className="mt-1 block text-sm text-neutral-500">{orb.short}</span>
              {st.sufficient && st.paraphrase && (
                <span className="mt-2 block rounded-lg bg-white p-2 text-sm leading-relaxed text-neutral-700">
                  Mirror heard: {st.paraphrase}
                  <span className="mt-1 block text-xs text-neutral-500">Would match on: {st.matchOn}</span>
                </span>
              )}
            </button>
          );
        })}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Talking with the Mirror — Orb {current.number}: {current.name}
        </h2>
        <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4">
          {orbChat.slice(-8).map((m, i) => (
            <div
              key={i}
              className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                m.from === "mirror" ? "bg-emerald-50 text-neutral-800" : "ml-auto bg-neutral-900 text-white"
              }`}
            >
              {m.text}
            </div>
          ))}
          {sending && <p className="text-sm italic text-neutral-400">The Mirror is listening…</p>}
        </div>
        <p className="text-xs leading-relaxed text-neutral-500">
          Sufficient means: {current.sufficientMeans} Not enough: {current.notSufficient}
        </p>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          placeholder="Tell me a real moment — a time, a place, a decision…"
          className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm leading-relaxed outline-none focus:border-emerald-600"
        />
        <button
          onClick={sendAnswer}
          disabled={!draft.trim() || sending}
          className="w-full rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40 hover:bg-emerald-700"
        >
          {sending ? "Listening…" : "Tell the Mirror"}
        </button>
        <button onClick={reset} className="w-full text-center text-xs text-neutral-400 underline underline-offset-2">
          Start over (clears the demo orbs)
        </button>
      </section>
    </div>
  );
}
