import { apiError } from "@/lib/api-error";
import { requireKnowledgeAdmin } from "@/lib/knowledge/admin-auth";
import { getKnowledgeStorage } from "@/lib/knowledge/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const authError = requireKnowledgeAdmin(request);
  if (authError) return authError;

  try {
    const storage = getKnowledgeStorage();
    await storage.reindex();
    return Response.json({
      success: true,
      documents: await storage.listSummaries(),
    });
  } catch (error) {
    console.error("[api/knowledge/admin/reindex] failed:", error);
    return apiError(
      "INTERNAL_ERROR",
      "Could not reindex the knowledge base.",
      500,
    );
  }
}
