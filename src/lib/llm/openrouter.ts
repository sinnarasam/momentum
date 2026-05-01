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
        const parsed = JSON.parse(raw);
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
    throw new LLMError("Chat JSON failed after retry", lastErr);
  } finally {
    clearTimeout(t);
  }
}
