import { apiError } from "@/lib/api-error";
import { getPromptStorage } from "@/lib/prompts/storage";
import { promptLocaleQuerySchema } from "@/lib/validation/prompts-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const localeParam = url.searchParams.get("locale")?.trim() || undefined;

  const locale = promptLocaleQuerySchema.safeParse(localeParam);
  if (!locale.success) {
    return apiError(
      "BAD_REQUEST",
      "The locale must be one of: en, ru, be.",
      400,
    );
  }

  try {
    const prompts = await getPromptStorage().listByLocale(locale.data ?? null);
    return Response.json({ success: true, prompts });
  } catch (error) {
    console.error("[api/prompts] failed to list prompts:", error);
    return apiError(
      "INTERNAL_ERROR",
      "Could not read the prompt library.",
      500,
    );
  }
}
