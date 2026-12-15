export class InternalApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "InternalApiError";
  }
}

type InternalApiResponse = { data: unknown; status: number };

const pendingGetRequests = new Map<string, Promise<InternalApiResponse>>();
let isRedirectingToLogin = false;

export async function requestInternalApi<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ data: T; status: number }> {
  const target = new URL(path, "http://skywrite.local");
  const safePath = target.pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const url = `/api/backend/${safePath}${target.search}`;
  const method = (init.method ?? "GET").toUpperCase();
  let result: InternalApiResponse;

  if (method === "GET" && init.body === undefined && init.signal === undefined) {
    const requestKey = JSON.stringify([
      url,
      Array.from(headers.entries()).sort(([left], [right]) =>
        left.localeCompare(right),
      ),
    ]);
    let pendingRequest = pendingGetRequests.get(requestKey);

    if (!pendingRequest) {
      pendingRequest = performInternalApiRequest(url, init, headers);
      pendingGetRequests.set(requestKey, pendingRequest);
      const clearPendingRequest = () => {
        if (pendingGetRequests.get(requestKey) === pendingRequest) {
          pendingGetRequests.delete(requestKey);
        }
      };
      void pendingRequest.then(clearPendingRequest, clearPendingRequest);
    }

    result = await pendingRequest;
  } else {
    result = await performInternalApiRequest(url, init, headers);
  }

  return { data: result.data as T, status: result.status };
}

async function performInternalApiRequest(
  url: string,
  init: RequestInit,
  headers: Headers,
): Promise<InternalApiResponse> {
  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
    credentials: "same-origin",
  });
  const responseText = await response.text();
  let body: unknown = null;

  if (responseText) {
    try {
      body = JSON.parse(responseText);
    } catch {
      body = responseText;
    }
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !isRedirectingToLogin
    ) {
      isRedirectingToLogin = true;
      window.location.replace("/");
    }

    const message =
      body && typeof body === "object" && "message" in body
        ? String((body as { message: unknown }).message)
        : `La API respondió ${response.status}`;
    throw new InternalApiError(message, response.status);
  }

  return { data: body, status: response.status };
}
