import { BackendApiError } from "@/lib/backend/client";
import { refreshWithBackend } from "@/lib/backend/auth";
import { destroySession, getSession, saveSession } from "@/lib/auth/session.server";
import { hasSameOrigin, jsonError } from "@/lib/bff/security";

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return jsonError("Origen no permitido.", 403);

  const session = await getSession();
  if (!session) return jsonError("La sesión ha expirado.", 401);

  try {
    const refreshed = await refreshWithBackend(session.refreshToken);
    await saveSession({
      ...session,
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken,
    });
    return Response.json({ user: session.user }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    if (error instanceof BackendApiError && error.status === 401) {
      await destroySession();
      return jsonError("La sesión ha expirado. Inicia sesión nuevamente.", 401);
    }

    return jsonError("No se pudo renovar la sesión.", 502);
  }
}