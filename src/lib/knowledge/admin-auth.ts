import { apiError } from "@/lib/api-error";
import {
  getAdminPasswordConfigurationMessage,
  isAdminPasswordConfigured,
  verifyAdminPassword,
} from "@/lib/knowledge/admin-password";

export function requireKnowledgeAdmin(request: Request): Response | null {
  if (!isAdminPasswordConfigured()) {
    return apiError(
      "KNOWLEDGE_NOT_CONFIGURED",
      getAdminPasswordConfigurationMessage(),
      503,
    );
  }

  const password = request.headers.get("x-admin-password");
  if (!verifyAdminPassword(password)) {
    return apiError(
      "UNAUTHORIZED",
      "The knowledge-base admin password is incorrect.",
      401,
    );
  }

  return null;
}
