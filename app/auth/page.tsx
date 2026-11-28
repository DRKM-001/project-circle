"use client";

import { useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";

export default function AuthPage() {
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [value, setValue] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");

  async function sendCode() {
    setMessage("");
    if (!supabaseConfigured || !supabase) {
      setMessage("Demo mode — sign-in isn't connected yet. The Mirror and the sample intros still work without it.");
      setSent(true);
      return;
    }
    try {
      if (mode === "phone") {
        const { error } = await supabase.auth.signInWithOtp({ phone: value });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email: value });
        if (error) throw error;
      }
      setSent(true);
      setMessage("Code / link sent — check your phone or inbox.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong sending the code.");
    }
  }

  async function verifyCode() {
    if (!supabaseConfigured || !supabase) {
      setMessage("Demo mode — nothing to verify against yet.");
      return;
    }
    try {
      if (mode === "phone") {
        const { error } = await supabase.auth.verifyOtp({ phone: value, token: code, type: "sms" });
        if (error) throw error;
        setMessage("Signed in. Welcome.");
      } else {
        setMessage("Tap the link in your email to sign in.");
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Verification failed.");
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col justify-center gap-4 overflow-hidden">
      <section className="shrink-0 space-y-2">
        <h1 className="font-serif text-3xl font-bold leading-tight">Sign in</h1>
        <p className="text-base leading-relaxed text-sand">
          Passwordless — phone or email link. Your phone is the ID check; no
          photo verification, ever.
        </p>
      </section>

      {!supabaseConfigured && (
        <p className="rounded-2xl border border-ember/40 bg-room p-3 text-sm leading-relaxed text-ember">
          Demo mode — sign-in isn&apos;t connected in this copy yet.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => { setMode("phone"); setSent(false); setMessage(""); }}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold ${mode === "phone" ? "bg-ember text-night" : "border border-line bg-card text-cream"}`}
        >
          Phone OTP
        </button>
        <button
          onClick={() => { setMode("email"); setSent(false); setMessage(""); }}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold ${mode === "email" ? "bg-ember text-night" : "border border-line bg-card text-cream"}`}
        >
          Email link
        </button>
      </div>

      <label className="block">
        <span className="text-sm font-semibold">{mode === "phone" ? "Phone number" : "Email address"}</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={mode === "phone" ? "+1 555 010 1234" : "you@example.com"}
          inputMode={mode === "phone" ? "tel" : "email"}
          className="mt-1 w-full rounded-xl border border-line bg-card p-3.5 text-[15px] outline-none focus:border-ember"
        />
      </label>

      <button
        onClick={sendCode}
        disabled={!value.trim()}
        className="w-full rounded-full bg-ember px-5 py-3.5 text-base font-semibold text-night disabled:opacity-40 hover:bg-emberdeep"
      >
        Send {mode === "phone" ? "code" : "magic link"}
      </button>

      {sent && mode === "phone" && (
        <div className="space-y-2">
          <label className="block">
            <span className="text-sm font-semibold">6-digit code</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              inputMode="numeric"
              className="mt-1 w-full rounded-xl border border-line bg-card p-3.5 text-[15px] outline-none focus:border-ember"
            />
          </label>
          <button
            onClick={verifyCode}
            disabled={code.trim().length < 4}
            className="w-full rounded-full border border-line bg-card px-5 py-3.5 text-base font-semibold text-cream disabled:opacity-40 hover:bg-room"
          >
            Verify and sign in
          </button>
        </div>
      )}

      {message && <p className="rounded-2xl bg-card p-3 text-[15px] leading-relaxed text-cream/90">{message}</p>}
    </div>
  );
}
