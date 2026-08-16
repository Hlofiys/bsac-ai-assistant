#!/usr/bin/env node

const apiKey = process.env.DEEPSEEK_API_KEY;
const model = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
const baseUrl = process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com/v1";

if (!apiKey) {
  console.error(
    "Missing DEEPSEEK_API_KEY. Set it in .env.local or .env before running the smoke test.",
  );
  console.error("Usage: DEEPSEEK_API_KEY=... npm run smoke:deepseek");
  process.exit(1);
}

const timeoutMs = Number(process.env.DEEPSEEK_TIMEOUT_MS ?? 60000);
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), timeoutMs);

try {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: "Reply with: DeepSeek connection OK",
        },
      ],
      stream: false,
      max_tokens: 32,
    }),
    signal: controller.signal,
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("DeepSeek smoke test failed");
    console.error(`Status: ${response.status}`);
    console.error(text);
    process.exit(1);
  }

  const data = await response.json();
  console.log("DeepSeek smoke test succeeded");
  console.log(data.choices?.[0]?.message?.content ?? "");
} catch (error) {
  if (error instanceof Error && error.name === "AbortError") {
    console.error(`DeepSeek smoke test timed out after ${timeoutMs}ms`);
  } else {
    console.error("DeepSeek smoke test failed");
    console.error(error instanceof Error ? error.message : String(error));
  }
  process.exit(1);
} finally {
  clearTimeout(timeout);
}
