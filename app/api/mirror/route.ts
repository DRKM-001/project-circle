import { NextResponse } from "next/server";
import { draftMirrorReply } from "@/lib/mirror";
import { callClaude } from "@/lib/claude";
import { ORBS } from "@/lib/orbs";

export async function POST(req: Request) {
  const body = (await req.json()) as { orbId?: string; answers?: string[] };
  const orb = ORBS.find((o) => o.id === body.orbId) ?? ORBS[0];
  const answers = Array.isArray(body.answers) ? body.answers : [];

  // Draft mode is the v0 default and the honest fallback: the reply is
  // computed on the server from the sufficiency rule, no key needed.
  const draft = draftMirrorReply(orb.id, answers);

  // If a Claude key is configured, try a live reply — but sufficiency is
  // still decided by the deterministic check, never by the model alone.
  // If the live call fails for any reason, fall back to draft silently.
  const claudeText = await callClaude([
    {
      role: "user",
      content: `Orb: ${orb.name}. The user said (free text, "actually, it's more like…" — the strategic questions are handled client-side):\n${answers.map((a) => `- ${a}`).join("\n")}\n\nReply as the Mirror: paraphrase what you heard in one or two sentences, name one thing you would match on, and either confirm this orb is sufficient or ask one more strategic question — a sharp choice between two poles, never an open-ended essay prompt. Never ask about income, wealth or photos.`,
    },
  ]);

  if (claudeText) {
    return NextResponse.json({ ...draft, text: claudeText, mode: "claude" as const });
  }
  return NextResponse.json(draft);
}
