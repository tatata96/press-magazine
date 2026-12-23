// Without a limit, a Shopify request that stalls keeps the page on its loader until the visitor
// gives up. Shopify normally answers in well under a second, so this only bounds the bad case.
export const DEFAULT_TIMEOUT_MS = 8_000;

// Safe to log: carries no URL, headers or body.
export class RequestTimeoutError extends Error {
  constructor() {
    super("The request timed out.");
    this.name = "RequestTimeoutError";
  }
}

export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  try {
    return await fetch(url, {...init, signal: AbortSignal.timeout(timeoutMs)});
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new RequestTimeoutError();
    }

    throw error;
  }
}
