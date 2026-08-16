export type JsonParseResult =
  { ok: true; data: unknown } | { ok: false; error: string };

const FENCE_PATTERN = /```(?:json)?\s*([\s\S]*?)```/i;

/**
 * Extract a JSON value from raw model output.
 *
 * Strategy (in order):
 * 1. Try to parse the whole text as JSON.
 * 2. Try to parse the content of a ```json (or ```) fenced block.
 * 3. Try to extract the first balanced JSON object or array and parse it.
 *
 * Never throws. Returns a controlled result.
 */
export function tryExtractJson(text: string): JsonParseResult {
  const trimmed = text.trim();

  if (!trimmed) {
    return { ok: false, error: "Empty response from model" };
  }

  const direct = tryParse(trimmed);
  if (direct.ok) return direct;

  const fenceMatch = trimmed.match(FENCE_PATTERN);
  if (fenceMatch?.[1]) {
    const fenced = tryParse(fenceMatch[1].trim());
    if (fenced.ok) return fenced;
  }

  const balanced = tryExtractBalanced(trimmed);
  if (balanced.ok) return balanced;

  return {
    ok: false,
    error: "Could not find valid JSON in the model response",
  };
}

/**
 * Extract the first balanced JSON object or array from a string and parse it.
 * Handles prose surrounding the JSON and truncated JSON gracefully.
 */
function tryExtractBalanced(text: string): JsonParseResult {
  const start = text.indexOf("{");
  const arrayStart = text.indexOf("[");

  let candidate: string | null = null;

  if (start !== -1 && (arrayStart === -1 || start <= arrayStart)) {
    candidate = extractBalanced(text, start, "{", "}");
  } else if (arrayStart !== -1) {
    candidate = extractBalanced(text, arrayStart, "[", "]");
  }

  if (candidate === null) {
    return { ok: false, error: "No JSON container found in model response" };
  }

  const parsed = tryParse(candidate);
  if (parsed.ok) return parsed;

  return { ok: false, error: "Extracted JSON container could not be parsed" };
}

function extractBalanced(
  text: string,
  start: number,
  open: string,
  close: string,
): string | null {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i += 1) {
    const char = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === open) {
      depth += 1;
    } else if (char === close) {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null;
}

function tryParse(text: string): JsonParseResult {
  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, error: "Invalid JSON syntax" };
  }
}

/**
 * Convenience wrapper: returns the parsed value or null on failure.
 */
export function extractJsonFromString(text: string): unknown {
  const result = tryExtractJson(text);
  return result.ok ? result.data : null;
}
