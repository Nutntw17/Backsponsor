export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

const TOKEN_KEY = "admin_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** Same-origin when UI is served from API; Vite dev uses proxy */
const base = "";

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (
    options.body &&
    typeof options.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${base}${path}`, { ...options, headers });
  let body: ApiResponse<T> = { success: false, message: "" };
  try {
    body = (await res.json()) as ApiResponse<T>;
  } catch {
    body = { success: false, message: res.statusText || "Request failed" };
  }

  if (res.status === 401) {
    clearToken();
    if (!window.location.hash.includes("login")) {
      window.location.hash = "#/login";
    }
  }

  if (!res.ok && !body.message) {
    body.message = res.statusText || `HTTP ${res.status}`;
  }

  return body;
}
