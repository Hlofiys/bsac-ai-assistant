import "server-only";
import { z } from "zod";

export const serverEnvSchema = z.object({
  DEEPSEEK_API_KEY: z.string().min(1, "DEEPSEEK_API_KEY is required"),
  DEEPSEEK_MODEL: z.string().min(1).default("deepseek-chat"),
  DEEPSEEK_BASE_URL: z
    .url("DEEPSEEK_BASE_URL must be a valid URL")
    .default("https://api.deepseek.com/v1"),
  DEEPSEEK_TEMPERATURE: z.coerce.number().min(0).max(2).default(0.4),
  DEEPSEEK_MAX_TOKENS: z.coerce.number().int().positive().default(2048),
  DEEPSEEK_TIMEOUT_MS: z.coerce.number().int().positive().default(60000),
  OPENROUTER_SORT: z
    .enum(["latency", "throughput", "price"])
    .optional()
    .default("latency"),
  OPENROUTER_PROVIDER_ORDER: z.string().optional().default(""),
  OPENROUTER_ROUTE: z.enum(["fallback", "best"]).optional(),
  PIXABAY_API_KEY: z.string().optional().default(""),
  ADMIN_PASSWORD: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim().length === 0
        ? undefined
        : value,
    z
      .string()
      .min(8, "ADMIN_PASSWORD must be at least 8 characters")
      .optional(),
  ),
  KNOWLEDGE_DATA_DIR: z.string().trim().min(1).default("./data/knowledge"),
  PROMPTS_DATA_DIR: z.string().trim().min(1).default("./data/prompts"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;
let cachedError: Error | null = null;

const SECRET_FIELD_NAMES = [
  "DEEPSEEK_API_KEY",
  "PIXABAY_API_KEY",
  "ADMIN_PASSWORD",
  "KNOWLEDGE_DATA_DIR",
  "PROMPTS_DATA_DIR",
];

/**
 * Parse and validate server environment variables.
 * Result is cached after the first successful parse.
 *
 * Never logs the API key value. On failure, logs only non-secret field names.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  if (cachedError) throw cachedError;

  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const failedFields = parsed.error.issues
      .map((issue) => issue.path.join("."))
      .filter((field) => !SECRET_FIELD_NAMES.includes(field));

    const message = `Invalid server environment configuration. Fields with errors: ${
      failedFields.length > 0 ? failedFields.join(", ") : "unknown"
    }`;

    const error = new Error(message);
    cachedError = error;
    throw error;
  }

  cached = parsed.data;
  return cached;
}

/**
 * Validate environment for the health endpoint without throwing.
 * Returns a boolean indicating whether required config is present.
 * Does not expose any values.
 */
export function serverEnvIsValid(): boolean {
  try {
    getServerEnv();
    return true;
  } catch {
    return false;
  }
}
