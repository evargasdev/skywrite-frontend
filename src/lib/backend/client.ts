import "server-only";

export class BackendApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly responseBody: unknown,
  ) {
    super(extractMessage(responseBody) ?? `Backend request failed (${status})`);
    this.name = "BackendApiError";
  }
}

function extractMessage(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const message = (value as Record<string, unknown>).message;
  if (typeof message === "string") return message;
  if (
    Array.isArray(message) &&
    message.every((item) => typeof item === "string")
  ) {
    return message.join(" ");
  }
  return null;
}

export function getBackendBaseUrl(): string {
  const configuredUrl = process.env.API_BASE_URL ?? "http://localhost:4000/api";
  const url = new URL(configuredUrl);

  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    throw new Error("API_BASE_URL debe usar HTTPS en producción.");
  }

  return url.toString().replace(/\/$/, "");
}

export async function backendRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const normalizedPath = path.replace(/^\/+/, "");
  const response = await fetch(`${getBackendBaseUrl()}/${normalizedPath}`, {
    ...init,
    cache: "no-store",
  });
  const responseText = await response.text();
  let responseBody: unknown = null;

  if (responseText) {
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      responseBody = responseText;
    }
  }

  if (!response.ok) {
    throw new BackendApiError(response.status, responseBody);
  }

  return responseBody as T;
}
