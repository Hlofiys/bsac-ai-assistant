import { revalidateTag } from "next/cache";
import { apiError } from "@/lib/api-error";
import { requireKnowledgeAdmin } from "@/lib/knowledge/admin-auth";
import { getPromptStorage } from "@/lib/prompts/storage";
import {
  promptDeleteSchema,
  promptInputSchema,
} from "@/lib/validation/prompts-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authError = requireKnowledgeAdmin(request);
  if (authError) return authError;

  try {
    const prompts = await getPromptStorage().list();
    return Response.json({ success: true, prompts });
  } catch (error) {
    console.error("[api/prompts/admin] failed to list prompts:", error);
    return apiError(
      "INTERNAL_ERROR",
      "Could not read the prompt library.",
      500,
    );
  }
}

export async function POST(request: Request) {
  const authError = requireKnowledgeAdmin(request);
  if (authError) return authError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("BAD_REQUEST", "A JSON body is required.", 400);
  }

  const parsed = promptInputSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "BAD_REQUEST",
      "Invalid prompt data. Check the fields and try again.",
      400,
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  try {
    const { id, ...input } = parsed.data;
    const prompt = await getPromptStorage().upsert(input, id);
    revalidateTag("prompts", "max");
    return Response.json({ success: true, prompt });
  } catch (error) {
    console.error("[api/prompts/admin] failed to save prompt:", error);
    return apiError("INTERNAL_ERROR", "Could not save the prompt.", 500);
  }
}

export async function DELETE(request: Request) {
  const authError = requireKnowledgeAdmin(request);
  if (authError) return authError;

  let id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  if (!id) {
    try {
      const body = (await request.json()) as { id?: unknown };
      id = typeof body.id === "string" ? body.id.trim() : "";
    } catch {
      // The query parameter form is also supported.
    }
  }

  const parsed = promptDeleteSchema.safeParse({ id });
  if (!parsed.success) {
    return apiError("BAD_REQUEST", "A prompt id is required.", 400);
  }

  try {
    const deleted = await getPromptStorage().delete(parsed.data.id);
    if (!deleted) return apiError("NOT_FOUND", "Prompt not found.", 404);
    revalidateTag("prompts", "max");
    return Response.json({ success: true });
  } catch (error) {
    console.error("[api/prompts/admin] failed to delete prompt:", error);
    return apiError("INTERNAL_ERROR", "Could not delete the prompt.", 500);
  }
}
