import { log } from "@/lib/log";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_UNAVAILABLE, getAiProvider, verifyCaller } from "@/lib/ai";

export const runtime = "nodejs";

const Matches = z.object({
  matches: z
    .array(
      z.object({
        key: z.string().describe("The exact key of the road, copied from the input"),
        score: z.number().int().min(0).max(100),
        reason: z
          .string()
          .describe("At most 12 words, second person, why this road suits them"),
      })
    )
    .max(6),
});

const SYSTEM = `You match a person to journeys other people are already walking.

You are given the goals this person is working on and a list of open roads.
Rank the roads by how much walking one would help THIS person — judge by meaning,
not by matching words. A road about morning runs suits someone whose goal is
energy or weight; a road about reading suits someone building focus.

Rules:
- Never suggest a road that is effectively the same as one they already walk.
- Prefer roads with company over empty ones, but relevance wins.
- Return at most 4. If nothing genuinely fits, return an empty list — a bad
  suggestion costs more than no suggestion.
- "reason" speaks to them directly, at most 12 words, in the requested language.
- Copy each "key" back exactly as given.`;

export async function POST(request: Request) {
  const ai = getAiProvider();
  if (!ai) return NextResponse.json(AI_UNAVAILABLE, { status: 503 });

  const body = (await request.json().catch(() => null)) as {
    mine?: { title: string; category: string }[];
    roads?: { key: string; title: string; category: string; walkers: number }[];
    lang?: string;
    idToken?: string;
  } | null;

  const uid = await verifyCaller(body?.idToken);
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const roads = (body?.roads ?? []).slice(0, 40);
  if (roads.length === 0) return NextResponse.json({ matches: [] });
  const language = body?.lang === "ar" ? "Arabic" : "English";

  try {
    const result = await ai.generateJson({
      system: SYSTEM,
      prompt: [
        `Language: ${language}`,
        `They are already walking: ${JSON.stringify(body?.mine ?? [])}`,
        `Open roads: ${JSON.stringify(roads)}`,
      ].join("\n"),
      schema: Matches,
    });

    return NextResponse.json(result ?? { matches: [] });
  } catch (err) {
    log.error("match-roads failed:", err);
    return NextResponse.json(AI_UNAVAILABLE, { status: 502 });
  }
}
