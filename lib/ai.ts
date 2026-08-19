import "server-only";
import { log } from "./log";
import { GoogleGenAI } from "@google/genai";
import sharp from "sharp";
import { z } from "zod";

/**
 * One interface, so the model provider is a configuration choice rather than
 * something baked through the app — the same shape the storage layer uses.
 *
 * Every implementation must return data already validated against the caller's
 * schema, or null. Callers are required to have a path that works without AI.
 */
export interface AiProvider {
  readonly name: string;
  generateJson<T>(req: {
    system: string;
    prompt: string;
    schema: z.ZodType<T>;
    maxOutputTokens?: number;
  }): Promise<T | null>;
  /** Returns a `data:` URI, or null. */
  generateImage(prompt: string): Promise<string | null>;
}

/** Fast and cheap; these are small structured tasks, not essays. */
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
/** Lowest-latency image model — a backdrop is scenery, not a poster. */
const DEFAULT_IMAGE_MODEL = "gemini-3.1-flash-lite-image";
/** Cheapest image model OpenRouter lists. */
const DEFAULT_OPENROUTER_IMAGE_MODEL = "google/gemini-2.5-flash-image";
/**
 * A Firestore document caps at 1 MiB, and the backdrop is stored as base64
 * inside one. Refuse anything that would not comfortably fit.
 */
export const MAX_BACKDROP_CHARS = 600_000;

/**
 * Image models return whatever they like — a 21:9 request came back as a 1 MB
 * PNG, which no document could hold. Rather than trust a provider flag that
 * may be ignored, re-encode every result here: one code path, one guarantee.
 *
 * It sits behind a scrim at 75% opacity, so a modest JPEG is indistinguishable
 * from the original and roughly twenty times smaller.
 */
async function shrink(raw: Buffer, label: string): Promise<string | null> {
  try {
    const jpeg = await sharp(raw)
      .resize({ width: 1400, withoutEnlargement: true })
      .jpeg({ quality: 68, mozjpeg: true })
      .toBuffer();

    const uri = `data:image/jpeg;base64,${jpeg.toString("base64")}`;
    log.info(
      `backdrop ${label}: ${Math.round(raw.length / 1024)} KB → ${Math.round(
        jpeg.length / 1024
      )} KB`
    );
    if (uri.length > MAX_BACKDROP_CHARS) {
      log.warn(`backdrop ${label}: still too large at ${uri.length} chars`);
      return null;
    }
    return uri;
  } catch (err) {
    log.error(`backdrop ${label}: re-encode failed`, err);
    return null;
  }
}

class GeminiProvider implements AiProvider {
  readonly name = "gemini";
  private client: GoogleGenAI;
  private model: string;
  private imageModel: string;

  constructor(apiKey: string) {
    this.client = new GoogleGenAI({ apiKey });
    this.model = process.env.GOOGLE_AI_MODEL || DEFAULT_MODEL;
    this.imageModel = process.env.GOOGLE_AI_IMAGE_MODEL || DEFAULT_IMAGE_MODEL;
  }

  async generateImage(prompt: string): Promise<string | null> {
    const response = await this.client.models.generateContent({
      model: this.imageModel,
      contents: prompt,
      config: {
        responseModalities: ["IMAGE"],
        // Only aspectRatio is accepted by the Developer API — outputMimeType
        // and outputCompressionQuality are Vertex-only and return a 400 here.
        imageConfig: {
          // Wide and letterboxed, to sit behind the road without cropping it.
          aspectRatio: "21:9",
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        return shrink(Buffer.from(part.inlineData.data, "base64"), "gemini");
      }
    }
    log.warn("backdrop gemini: no image part in the response");
    return null;
  }

  async generateJson<T>({
    system,
    prompt,
    schema,
    maxOutputTokens = 1200,
  }: {
    system: string;
    prompt: string;
    schema: z.ZodType<T>;
    maxOutputTokens?: number;
  }): Promise<T | null> {
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: prompt,
      config: {
        systemInstruction: system,
        responseMimeType: "application/json",
        // Gemini constrains generation to the schema; we still validate the
        // result, because "constrained" is not the same as "guaranteed".
        responseJsonSchema: z.toJSONSchema(schema),
        maxOutputTokens,
      },
    });

    const text = response.text;
    if (!text) return null;

    const parsed = schema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  }
}

/**
 * Image generation through OpenRouter.
 *
 * A separate endpoint from chat — `/api/v1/images` takes a plain prompt and
 * returns base64 bytes, so no SDK is involved. Worth having as an alternative
 * because Google's image models require a billing account, while OpenRouter
 * runs on prepaid credit.
 */
class OpenRouterImages {
  constructor(
    private apiKey: string,
    private model = process.env.OPENROUTER_IMAGE_MODEL || DEFAULT_OPENROUTER_IMAGE_MODEL
  ) {}

  async generateImage(prompt: string): Promise<string | null> {
    const res = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        // Attribution headers OpenRouter uses for its rankings; harmless.
        "X-Title": "You Can",
      },
      body: JSON.stringify({
        model: this.model,
        prompt,
        aspect_ratio: "21:9",
      }),
    });

    if (!res.ok) {
      log.warn("openrouter image failed:", res.status, (await res.text()).slice(0, 200));
      return null;
    }

    const data = (await res.json()) as {
      data?: { b64_json?: string; media_type?: string }[];
    };
    const first = data.data?.[0];
    if (!first?.b64_json) {
      log.warn("backdrop openrouter: no image in the response");
      return null;
    }
    return shrink(Buffer.from(first.b64_json, "base64"), "openrouter");
  }
}

/**
 * Text and images can come from different places. Google's free tier covers
 * text but not images, so OpenRouter is preferred for painting whenever its
 * key is present.
 */
class CompositeProvider implements AiProvider {
  readonly name: string;
  constructor(
    private text: AiProvider,
    private images: { generateImage(p: string): Promise<string | null> }
  ) {
    this.name = `${text.name}+images`;
  }
  generateJson: AiProvider["generateJson"] = (req) => this.text.generateJson(req);
  generateImage = (prompt: string) => this.images.generateImage(prompt);
}

/** Null when no provider is configured — every AI feature then stays hidden. */
export function getAiProvider(): AiProvider | null {
  const googleKey = process.env.GOOGLE_AI_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (!googleKey) return null; // text is required; images are the extra

  const gemini = new GeminiProvider(googleKey);
  return openRouterKey
    ? new CompositeProvider(gemini, new OpenRouterImages(openRouterKey))
    : gemini;
}

export const isAiEnabled = Boolean(process.env.GOOGLE_AI_API_KEY);

/**
 * These routes spend a quota, so they are not open to the internet. The caller
 * sends its Firebase ID token and we verify it against Identity Toolkit —
 * which needs no service-account key, just the public web API key.
 */
export async function verifyCaller(idToken: string | undefined): Promise<string | null> {
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!idToken || !key) return null;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { users?: { localId?: string }[] };
    return data.users?.[0]?.localId ?? null;
  } catch {
    return null;
  }
}

export const AI_UNAVAILABLE = { error: "unavailable" } as const;
