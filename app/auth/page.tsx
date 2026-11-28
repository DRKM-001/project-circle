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
      setMessage("Supabase isn't configured yet — demo mode. The fresh Project Circle project hasn't been created, so sign-in is stubbed in v0. You can still use the Mirror and the sample intros without signing in.");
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
      setMessage("Demo mode — no live Supabase project yet, so there's nothing to verify against.");
      return;
    }
    try {
      if (mode === "phone") {
        const { error } = await supabase.auth.verifyOtp({ phone: value, token: code, type: "sms" });
        if (error) throw error;
        setMessage("Signed in. Welcome to Project Circle.");
      } else {
        setMessage("Email magic links sign you in when you tap the link — no code needed.");
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Verification failed.");
    }
  }

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <h1 className="font-serif text-2xl font-bold leading-tight">Sign in</h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Passwordless. Phone OTP or an email magic link — no password to
          remember, no social login in v0. Your phone also doubles as the
          ID check. No photo verification, ever.
        </p>
      </section>

      {!supabaseConfigured && (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm leading-relaxed text-amber-800">
          Supabase isn&apos;t configured yet — set NEXT_PUBLIC_SUPABASE_URL and
          NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local once the fresh project
          exists. Until then this page is a stub.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => { setMode("phone"); setSent(false); setMessage(""); }}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold ${mode === "phone" ? "bg-emerald-600 text-white" : "border border-neutral-300 bg-white text-neutral-700"}`}
        >
          Phone OTP
        </button>
        <button
          onClick={() => { setMode("email"); setSent(false); setMessage(""); }}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold ${mode === "email" ? "bg-emerald-600 text-white" : "border border-neutral-300 bg-white text-neutral-700"}`}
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
          className="mt-1 w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm outline-none focus:border-emerald-600"
        />
      </label>

      <button
        onClick={sendCode}
        disabled={!value.trim()}
        className="w-full rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40 hover:bg-emerald-700"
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
              className="mt-1 w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm outline-none focus:border-emerald-600"
            />
          </label>
          <button
            onClick={verifyCode}
            disabled={code.trim().length < 4}
            className="w-full rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-700 disabled:opacity-40 hover:bg-neutral-50"
          >
            Verify and sign in
          </button>
        </div>
      )}

      {message && <p className="rounded-2xl bg-neutral-100 p-3 text-sm leading-relaxed text-neutral-700">{message}</p>}
    </div>
  );
}
