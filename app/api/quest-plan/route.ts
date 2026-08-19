import { log } from "@/lib/log";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_UNAVAILABLE, getAiProvider, verifyCaller } from "@/lib/ai";

export const runtime = "nodejs";

const CATEGORIES = ["fitness", "learning", "reading", "mind", "craft", "custom"] as const;

/** The shape the quest form needs, guaranteed by the model rather than parsed. */
const QuestPlan = z.object({
  title: z.string().describe("A concrete, measurable goal, at most 60 characters"),
  category: z.enum(CATEGORIES),
  durationDays: z.number().int().min(14).max(90),
  why: z.string().describe("One sentence, in the user's own voice, on why it matters"),
});

const SYSTEM = `You turn a vague intention into one concrete goal someone can finish.

This is not a habit tracker — every goal here has an end. The person will reach a
last day and be done, so the goal must be something that can actually be
completed, not something they do forever.

Rules:
- The title is a goal, not a task list. Measurable, specific, at most 60 characters.
- Prefer a smaller goal that will actually be finished over an ambitious one.
- durationDays: 14 to reset something, 30 to establish it, 60-90 for a skill
  or a long read.
- "why" is written in the user's own voice, first person, one sentence. It is what
  they will read on day nine when they want to stop — make it personal, not generic.
- Reply entirely in the requested language.

Categories: fitness (body), learning (a skill), reading (books/knowledge),
mind (calm, focus, mood), craft (making or shipping something), custom (anything else).`;

export async function POST(request: Request) {
  const ai = getAiProvider();
  if (!ai) return NextResponse.json(AI_UNAVAILABLE, { status: 503 });

  const body = (await request.json().catch(() => null)) as {
    goal?: string;
    lang?: string;
    idToken?: string;
  } | null;

  const uid = await verifyCaller(body?.idToken);
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const goal = (body?.goal ?? "").trim().slice(0, 300);
  if (goal.length < 3) return NextResponse.json({ error: "empty" }, { status: 400 });
  const language = body?.lang === "ar" ? "Arabic" : "English";

  try {
    const plan = await ai.generateJson({
      system: SYSTEM,
      prompt: `Language: ${language}\nWhat they said they want: "${goal}"`,
      schema: QuestPlan,
    });

    if (!plan) return NextResponse.json({ error: "unparsed" }, { status: 502 });
    return NextResponse.json(plan);
  } catch (err) {
    log.error("quest-plan failed:", err);
    return NextResponse.json(AI_UNAVAILABLE, { status: 502 });
  }
}
