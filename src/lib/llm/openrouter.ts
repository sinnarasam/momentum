import { z } from "zod";

const DEFAULT_MODEL =
  process.env.OPENROUTER_MODEL ?? "anthropic/claude-haiku-4.5";
const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class LLMError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = "LLMError";
  }
}

async function callOnce(
  messages: ChatMessage[],
  signal: AbortSignal,
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new LLMError("OPENROUTER_API_KEY missing");

  const res = await fetch(ENDPOINT, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://momentum.local",
      "X-Title": "Momentum",
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages,
      response_format: { type: "json_object" },
      temperature: 0.5,
      // Cap at 1500 to stay within OpenRouter free-tier credit ceiling
      // (the default max_tokens for some models is 64k, which 402s on free).
      // 5 reasoning strings × ~120 chars ≈ ~600 tokens — 1500 leaves headroom.
      max_tokens: 1500,
    }),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new LLMError(`OpenRouter ${res.status}: ${txt}`);
  }
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new LLMError("OpenRouter response missing message.content");
  }
  return content;
}

/**
 * Some upstream providers (e.g. Anthropic via Bedrock) still wrap JSON in
 * a ```json ...``` fence even when response_format: json_object is set.
 * Try direct parse first, then fall back to fence extraction.
 */
function extractJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenced) {
      return JSON.parse(fenced[1].trim());
    }
    throw new SyntaxError(`response is neither JSON nor fenced JSON: ${raw.slice(0, 200)}`);
  }
}

/**
 * Chat completion with JSON-mode output, validated against a zod schema.
 * One retry on parse/validation failure.
 */
export async function chatJson<T extends z.ZodType>(
  schema: T,
  messages: ChatMessage[],
  opts: { timeoutMs?: number } = {},
): Promise<z.infer<T>> {
  const timeoutMs = opts.timeoutMs ?? 30_000;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeoutMs);

  try {
    let workingMessages = messages;
    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const raw = await callOnce(workingMessages, ac.signal);
        const parsed = extractJson(raw);
        return schema.parse(parsed);
      } catch (e) {
        lastErr = e;
        if (attempt === 0) {
          workingMessages = [
            ...workingMessages,
            {
              role: "user",
              content:
                "직전 응답을 JSON으로 파싱하지 못했거나 스키마와 불일치합니다. 정확한 JSON 형식으로 다시 응답해 주세요.",
            },
          ];
        }
      }
    }
    const cause =
      lastErr instanceof Error ? lastErr.message : String(lastErr);
    throw new LLMError(`Chat JSON failed after retry: ${cause}`, lastErr);
  } finally {
    clearTimeout(t);
  }
}
