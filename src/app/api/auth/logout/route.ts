import { logoutWithBackend } from "@/lib/backend/auth";
import { destroySession, getSession } from "@/lib/auth/session.server";
import { hasSameOrigin, jsonError } from "@/lib/bff/security";

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return jsonError("Origen no permitido.", 403);

  const session = await getSession();
  try {
    if (session) await logoutWithBackend(session.refreshToken);
  } catch {
    // The local session must still be removed if the API is unavailable.
  } finally {
    await destroySession();
  }

  return Response.json({ success: true }, { headers: { "cache-control": "no-store" } });
}