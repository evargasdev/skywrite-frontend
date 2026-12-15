import { saveSession } from "@/lib/auth/session.server";
import { USER_ROLES, type AppSession } from "@/lib/auth/types";
import { loginWithBackend } from "@/lib/backend/auth";
import { BackendApiError } from "@/lib/backend/client";
import { hasSameOrigin, jsonError } from "@/lib/bff/security";

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return jsonError("Origen no permitido.", 403);

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return jsonError("Envía un correo y una contraseña válidos.", 400);
  }

  const { email, password } = body as Record<string, unknown>;
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 255 ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 255
  ) {
    return jsonError("Envía un correo y una contraseña válidos.", 400);
  }

  try {
    const response = await loginWithBackend(email, password);
    if (
      !response.user ||
      typeof response.user.id !== "string" ||
      typeof response.user.email !== "string" ||
      !USER_ROLES.includes(response.user.role) ||
      typeof response.accessToken !== "string" ||
      typeof response.refreshToken !== "string"
    ) {
      return jsonError("La respuesta de autenticación no es válida.", 502);
    }

    const session: AppSession = {
      user: {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
      },
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    };
    await saveSession(session);

    return Response.json(
      { user: session.user },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof BackendApiError) {
      const status =
        error.status >= 400 && error.status < 500 ? error.status : 502;
      const message =
        status === 401 ? "Correo o contraseña incorrectos." : error.message;
      return jsonError(message, status);
    }

    return jsonError("No se pudo completar el inicio de sesión.", 502);
  }
}
