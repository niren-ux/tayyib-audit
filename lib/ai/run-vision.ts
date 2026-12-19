import { createClient, getConfig } from "./client";

const TIMEOUT_MS = 25_000;

/** Minimal client shape so tests can inject a mock. The real OpenAI client satisfies it. */
export interface VisionClient {
  chat: {
    completions: {
      create(
        body: any,
        options?: { signal?: AbortSignal },
      ): Promise<{ choices: Array<{ message?: { content?: string | null } }> }>;
    };
  };
}

export interface RunVisionOptions<T> {
  systemPrompt: string;
  userText: string;
  imageDataUrl: string;
  parse: (raw: unknown) => T | null;
  fallback: () => T;
  client?: VisionClient;
  model?: string;
}

export function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const m = trimmed.match(/^```[a-zA-Z0-9_-]*\s*\n?([\s\S]*?)\n?\s*```$/);
  return (m ? m[1] : trimmed).trim();
}

function logError(err: unknown): void {
  console.error("runVision failed FULL:", err);


}

export async function runVision<T>(
  opts: RunVisionOptions<T>,
): Promise<{ data: T; source: "ai" | "fallback" }> {
  const fb = (): { data: T; source: "fallback" } => ({
    data: opts.fallback(),
    source: "fallback",
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const cfg = getConfig();
    let client = opts.client;
    if (!client) {
      if (!cfg.apiKey) return fb();
      client = createClient(cfg) as unknown as VisionClient;
    }
    const model = opts.model ?? cfg.model;

    const controller = new AbortController();
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        const err = new Error("timeout");
        err.name = "TimeoutError";
        reject(err);
      }, TIMEOUT_MS);
    });

    const call = client.chat.completions.create(
      {
        model,
       //esponse_format: { type: "json_object" },
        messages: [
          { role: "system", content: opts.systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: opts.userText },
              { type: "image_url", image_url: { url: opts.imageDataUrl } },
            ],
          },
        ],
      },
      { signal: controller.signal },
    );
    // Avoid unhandled rejection if the timeout wins the race.
    call.catch(() => undefined);

    const res = await Promise.race([call, timeout]);
    const content = res?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) return fb();

    const raw: unknown = JSON.parse(stripCodeFences(content));
    const data = opts.parse(raw);
    if (data === null || data === undefined) return fb();
    return { data, source: "ai" };
  } catch (err) {
    logError(err);
    try {
      return fb();
    } catch (fbErr) {
      logError(fbErr);
      throw fbErr;
    }
  } finally {
    if (timer) clearTimeout(timer);
  }
}
