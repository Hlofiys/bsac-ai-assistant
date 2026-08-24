import { apiError } from "@/lib/api-error";
import { requireKnowledgeAdmin } from "@/lib/knowledge/admin-auth";
import { getKnowledgeStorage } from "@/lib/knowledge/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authError = requireKnowledgeAdmin(request);
  if (authError) return authError;

  try {
    const documents = await getKnowledgeStorage().listSummaries();
    return Response.json({ success: true, documents });
  } catch (error) {
    console.error("[api/knowledge/admin] failed to list documents:", error);
    return apiError(
      "INTERNAL_ERROR",
      "Could not read the knowledge base.",
      500,
    );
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

  if (!id || id.length > 100) {
    return apiError("BAD_REQUEST", "A document id is required.", 400);
  }

  try {
    const deleted = await getKnowledgeStorage().deleteDocument(id);
    if (!deleted) return apiError("NOT_FOUND", "Document not found.", 404);
    return Response.json({ success: true });
  } catch (error) {
    console.error("[api/knowledge/admin] failed to delete document:", error);
    return apiError(
      "INTERNAL_ERROR",
      "Could not delete the knowledge-base document.",
      500,
    );
  }
}
