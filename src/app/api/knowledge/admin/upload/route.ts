import { apiError } from "@/lib/api-error";
import { requireKnowledgeAdmin } from "@/lib/knowledge/admin-auth";
import { ingestAttachments } from "@/lib/knowledge/ingest";
import { getKnowledgeStorage } from "@/lib/knowledge/storage";
import { checkRateLimit } from "@/lib/rate-limit";
import { fileAttachmentListSchema } from "@/lib/validation/files-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function parseAttachments(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    const body = (await request.json()) as {
      files?: unknown;
      attachments?: unknown;
    };
    return body.files ?? body.attachments;
  }

  const form = await request.formData();
  const values = [...form.getAll("files"), ...form.getAll("file")];
  const attachments = [];
  for (const value of values) {
    if (
      typeof value !== "object" ||
      value === null ||
      !("arrayBuffer" in value) ||
      typeof value.arrayBuffer !== "function"
    ) {
      continue;
    }

    const file = value as File;
    const bytes = Buffer.from(await file.arrayBuffer());
    attachments.push({
      filename: file.name || "upload",
      mediaType: file.type || "application/octet-stream",
      dataUrl: `data:${file.type || "application/octet-stream"};base64,${bytes.toString("base64")}`,
    });
  }
  return attachments;
}

export async function POST(request: Request) {
  const authError = requireKnowledgeAdmin(request);
  if (authError) return authError;

  const rateLimit = checkRateLimit(request);
  if (!rateLimit.allowed) {
    return apiError(
      "RATE_LIMITED",
      "You are sending too many requests. Please wait a moment.",
      429,
      { retryAfterMs: rateLimit.retryAfterMs },
    );
  }

  let raw: unknown;
  try {
    raw = await parseAttachments(request);
  } catch {
    return apiError("BAD_REQUEST", "Could not read the uploaded files.", 400);
  }

  const parsed = fileAttachmentListSchema.safeParse(raw);
  if (!parsed.success) {
    return apiError("BAD_REQUEST", "Attach one to four supported files.", 400, {
      issues: parsed.error.issues.slice(0, 5),
    });
  }

  try {
    const documents = await ingestAttachments(parsed.data);
    const storage = getKnowledgeStorage();
    for (const document of documents) {
      await storage.addDocument(document);
    }
    return Response.json({
      success: true,
      documents: await storage.listSummaries(),
    });
  } catch (error) {
    console.error("[api/knowledge/admin/upload] failed:", error);
    return apiError(
      "BAD_REQUEST",
      "One or more files could not be indexed.",
      400,
    );
  }
}
