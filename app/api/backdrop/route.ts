import { log } from "@/lib/log";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_UNAVAILABLE, getAiProvider, verifyCaller } from "@/lib/ai";

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * The fallback when image generation is unavailable: the model picks a palette
 * instead of painting pixels, and the map re-colours its own terrain. Costs a
 * fraction, renders instantly, and stays crisp at any size.
 */
/**
 * What to actually draw. Derived from the goal by the text model, because a
 * per-category hint is too blunt: "Learn to sew" and "Build a bookshelf" are
 * both craft, and a shared hint about a workbench pulls sewing toward wood.
 */
const Subject = z.object({
  subject: z
    .string()
    .max(160)
    .describe("Concrete objects and setting this goal involves, comma separated"),
});

const Theme = z.object({
  skyTop: z.string().regex(HEX),
  skyBottom: z.string().regex(HEX),
  hillFar: z.string().regex(HEX),
  hillNear: z.string().regex(HEX),
  accent: z.string().regex(HEX),
});

const SUBJECT_SYSTEM = `You name what a picture of someone's goal should contain.

Reply with the concrete, specific objects and setting — the things a person
would actually see doing this. "Learn to sew" is a needle, thread, fabric and a
sewing machine on a lit table; it is NOT a generic workbench. "Run 5k" is
running shoes and an open road at dawn. Be specific to the goal given, never
generic to its category.

Objects and place only. No people, no text, no style words, no adjectives about
mood or colour. At most 160 characters.`;

const THEME_SYSTEM = `You choose a colour palette for a dark fantasy map background.

It sits behind a glowing road with labels on it, so every colour must be DARK and
low-contrast — think night, dusk, deep shade. The accent is the only bright one,
and it is used sparingly on the horizon.

Let the goal steer the mood: a running goal suggests cold dawn blues, a reading
goal suggests warm lamplight, a calm goal suggests deep still greens.

Return six-digit hex colours only.`;

export const runtime = "nodejs";
export const maxDuration = 60;

/** What to actually show, per kind of goal. */
const SUBJECTS: Record<string, string> = {
  fitness: "running shoes on a trail, a lone figure in motion, open road at dawn",
  learning: "an open notebook and practice tools on a desk, lit late at night",
  reading: "stacked books, turned pages, a single reading lamp",
  mind: "a quiet empty room, still water, one candle burning",
  craft: "a workbench with tools and something half-finished on it",
  custom: "the objects and the place this goal actually happens in",
};

/**
 * Generated once per quest and stored, so the map is not regenerated on every
 * visit.
 *
 * The picture depicts the goal itself — the activity, the objects, the place.
 * Two constraints keep it usable as a background: it stays dark enough for the
 * road and its labels to sit on top, and the middle band is left calm so the
 * path is not competing with detail.
 */
function buildPrompt(title: string, subject: string) {
  return [
    `A cinematic wide illustration of this personal goal: "${title}".`,
    `Show the goal itself — ${subject}. It should be immediately recognisable`,
    "as that goal, not an abstract landscape.",
    "Style: painterly and atmospheric, dark muted palette with warm highlights,",
    "soft depth of field, moody light.",
    "Composition: subject weighted toward the left and right thirds, with the",
    "middle band calmer and darker so text can sit over it.",
    "People may appear only as distant silhouettes, never faces or portraits.",
    "Absolutely no text, no letters, no numbers, no logos, no watermarks,",
    "no user interface elements, no borders or frames.",
  ].join(" ");
}

export async function POST(request: Request) {
  const ai = getAiProvider();
  if (!ai) return NextResponse.json(AI_UNAVAILABLE, { status: 503 });

  const body = (await request.json().catch(() => null)) as {
    title?: string;
    category?: string;
    idToken?: string;
  } | null;

  const uid = await verifyCaller(body?.idToken);
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const title = (body?.title ?? "").trim().slice(0, 80);
  if (!title) return NextResponse.json({ error: "empty" }, { status: 400 });

  const category = body?.category ?? "custom";

  // Work out what to draw before drawing it. Cheap, and it is the difference
  // between a sewing picture and a generic craft picture.
  let subject = SUBJECTS[category] ?? SUBJECTS.custom;
  try {
    const derived = await ai.generateJson({
      system: SUBJECT_SYSTEM,
      prompt: `Goal: "${title}"`,
      schema: Subject,
    });
    if (derived?.subject) subject = derived.subject;
  } catch {
    // Keep the category hint as the fallback.
  }

  // Try to paint an actual picture first.
  try {
    const dataUri = await ai.generateImage(buildPrompt(title, subject));
    if (dataUri) return NextResponse.json({ dataUri, subject });
  } catch (err) {
    // Image models need billing enabled; a 429 here is expected on a free key.
    log.warn("image backdrop unavailable, falling back to a palette:", err);
  }

  // Otherwise dress the map in a palette chosen for this goal.
  try {
    const theme = await ai.generateJson({
      system: THEME_SYSTEM,
      prompt: `Goal: "${title}"\nKind: ${category}`,
      schema: Theme,
    });
    if (!theme) return NextResponse.json({ error: "unpainted" }, { status: 502 });
    return NextResponse.json({ theme });
  } catch (err) {
    log.error("backdrop failed:", err);
    return NextResponse.json(AI_UNAVAILABLE, { status: 502 });
  }
}
