import type { TrackedFaceRecord } from "@/types/face";
import type {
  ActivitySessionRecord,
  BackendHealthResponse,
} from "@/types/monitoring";

export interface ApiResult<T> {
  ok: boolean;
  configured: boolean;
  data: T | null;
  error: string | null;
  statusCode?: number;
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

export function isApiConfigured(): boolean {
  return getApiBaseUrl().length > 0;
}

async function requestJson<T>(
  path: string,
  init?: RequestInit
): Promise<ApiResult<T>> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return {
      ok: false,
      configured: false,
      data: null,
      error:
        "NEXT_PUBLIC_API_URL is not configured. Start the FastAPI backend and set NEXT_PUBLIC_API_URL to connect.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        configured: true,
        data: null,
        statusCode: response.status,
        error: `Backend responded with HTTP ${response.status}`,
      };
    }

    const payload = (await response.json()) as T;
    return {
      ok: true,
      configured: true,
      data: payload,
      error: null,
      statusCode: response.status,
    };
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Backend health request timed out (5s)."
        : err instanceof Error
          ? err.message
          : "Unable to reach FastAPI backend.";

    return {
      ok: false,
      configured: true,
      data: null,
      error: message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export const faceTrackApi = {
  checkHealth: () => requestJson<BackendHealthResponse>("/health"),

  getSessions: () => requestJson<ActivitySessionRecord[]>("/api/v1/sessions"),

  getTrackedFaces: () => requestJson<TrackedFaceRecord[]>("/api/v1/faces/tracked"),

  startMonitoringSession: () =>
    requestJson<{ sessionId: string }>("/api/v1/monitoring/start", {
      method: "POST",
    }),

  stopMonitoringSession: (sessionId: string) =>
    requestJson<{ stopped: boolean }>(`/api/v1/monitoring/${sessionId}/stop`, {
      method: "POST",
    }),
};
