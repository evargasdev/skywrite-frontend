import {
    destroySession,
    getSession,
    saveSession,
} from "@/lib/auth/session.server";
import { refreshWithBackend } from "@/lib/backend/auth";
import { BackendApiError, getBackendBaseUrl } from "@/lib/backend/client";
import { hasSameOrigin, jsonError } from "@/lib/bff/security";

type RouteContext = { params: Promise<{ path: string[] }> };
const ALLOWED_METHODS = new Set(["GET", "POST", "PATCH", "PUT", "DELETE"]);

async function handle(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  if (!ALLOWED_METHODS.has(request.method)) {
    return jsonError("Método no permitido.", 405);
  }

  const segments = (await context.params).path;
  if (
    !segments.length ||
    segments.some(
      (segment) =>
        !/^[a-zA-Z0-9._~-]+$/.test(segment) ||
        segment === "." ||
        segment === "..",
    ) ||
    segments[0]?.toLowerCase() === "auth"
  ) {
    return jsonError("Ruta no permitida.", 400);
  }

  if (
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    !hasSameOrigin(request)
  ) {
    return jsonError("Origen no permitido.", 403);
  }

  const session = await getSession();
  if (!session) return jsonError("Autenticación requerida.", 401);

  const url = new URL(request.url);
  const backendUrl = `${getBackendBaseUrl()}/${segments.map(encodeURIComponent).join("/")}${url.search}`;
  const body = ["GET", "HEAD"].includes(request.method)
    ? undefined
    : await request.arrayBuffer();
  const headers = new Headers({
    authorization: `Bearer ${session.accessToken}`,
    accept: request.headers.get("accept") ?? "application/json",
  });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  const send = (accessToken: string) => {
    headers.set("authorization", `Bearer ${accessToken}`);
    return fetch(backendUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
  };

  try {
    let response = await send(session.accessToken);

    if (response.status === 401) {
      try {
        const refreshed = await refreshWithBackend(session.refreshToken);
        const updatedSession = {
          ...session,
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
        };
        await saveSession(updatedSession);
        response = await send(updatedSession.accessToken);
      } catch (error) {
        if (error instanceof BackendApiError && error.status === 401) {
          await destroySession();
          return jsonError(
            "La sesión ha expirado. Inicia sesión nuevamente.",
            401,
          );
        }
        return jsonError("No se pudo renovar la sesión.", 502);
      }
    }

    if (response.status === 401) await destroySession();
    const responseBody = await response.text();
    const responseHeaders = new Headers({ "cache-control": "no-store" });
    const backendContentType = response.headers.get("content-type");
    if (backendContentType)
      responseHeaders.set("content-type", backendContentType);

    return new Response(responseBody || null, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch {
    return jsonError("No se pudo conectar con la API.", 502);
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;

export async function HEAD(request: Request, context: RouteContext) {
  return handle(request, context);
}
