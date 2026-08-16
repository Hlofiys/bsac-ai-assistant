import { serverEnvIsValid } from "@/lib/validation/env-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  const healthy = serverEnvIsValid();

  return Response.json(
    {
      success: true,
      status: healthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    },
  );
}
