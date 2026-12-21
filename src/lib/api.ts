import { authClient } from "./auth-client";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let cachedToken: string | null = null;
let cachedTokenExpiresAt = 0;

export function clearCachedToken() {
  cachedToken = null;
  cachedTokenExpiresAt = 0;
}

export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  const now = Date.now();
  if (!forceRefresh && cachedToken && now < cachedTokenExpiresAt) {
    return cachedToken;
  }

  try {
    const res = await authClient.token();
    if (res?.data?.token) {
      cachedToken = res.data.token;
      // Cache for 10 minutes before refreshing
      cachedTokenExpiresAt = now + 10 * 60 * 1000;
      return cachedToken;
    }
  } catch {
    // Ignore when unauthenticated
  }

  cachedToken = null;
  cachedTokenExpiresAt = 0;
  return null;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: {
    method?: string;
    body?: unknown;
    auth?: boolean;
    isFormData?: boolean;
  } = {}
): Promise<T> {
  const { method = "GET", body, auth = true, isFormData = false } = options;
  const headers: Record<string, string> = {};

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = await getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const doFetch = async (hdrs: Record<string, string>) =>
    fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: hdrs,
      credentials: "include",
      body: isFormData
        ? (body as FormData)
        : body !== undefined
        ? JSON.stringify(body)
        : undefined,
    });

  let response = await doFetch(headers);

  // Retry once with refreshed JWT if 401
  if (response.status === 401 && auth) {
    const freshToken = await getAuthToken(true);
    if (freshToken) {
      headers["Authorization"] = `Bearer ${freshToken}`;
      response = await doFetch(headers);
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed (${response.status})`,
      response.status,
      data?.code,
      data?.details
    );
  }

  return data as T;
}

export async function uploadImageFile(
  file: File,
  folder = "ecocycle/uploads"
): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("folder", folder);

  const res = await apiRequest<{ success: boolean; data: { url: string } }>(
    "/api/upload/image",
    {
      method: "POST",
      body: formData,
      auth: true,
      isFormData: true,
    }
  );
  return res.data.url;
}
