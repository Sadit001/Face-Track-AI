"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { faceTrackApi, isApiConfigured } from "@/services/api";
import type { ConnectionStatus } from "@/types/monitoring";
import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
} from "@/types/settings";

const STORAGE_KEY = "facetrack_ai_settings_v1";
const SETTINGS_EVENT = "facetrack-settings-updated";

function subscribeToSettings(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SETTINGS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SETTINGS_EVENT, callback);
  };
}

function getSettingsSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getSettingsServerSnapshot(): string {
  return "";
}

interface AppRuntimeContextValue {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetSettings: () => void;
  connectionStatus: ConnectionStatus;
  connectionDetail: string;
  setConnectionState: (status: ConnectionStatus, detail?: string) => void;
  checkBackendConnection: () => Promise<void>;
}

const AppRuntimeContext = createContext<AppRuntimeContextValue | null>(null);

export function AppRuntimeProvider({ children }: { children: ReactNode }) {
  const rawSettings = useSyncExternalStore(
    subscribeToSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot
  );

  const settings = useMemo<AppSettings>(() => {
    if (!rawSettings) {
      return DEFAULT_APP_SETTINGS;
    }
    try {
      const parsed = JSON.parse(rawSettings) as Partial<AppSettings>;
      return { ...DEFAULT_APP_SETTINGS, ...parsed };
    } catch {
      return DEFAULT_APP_SETTINGS;
    }
  }, [rawSettings]);

  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [connectionDetail, setConnectionDetail] = useState<string>(
    "FastAPI AI backend is not connected (Frontend Demo Mode)."
  );

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings.theme]);

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      const next = { ...settings, ...partial };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(SETTINGS_EVENT));
      } catch {
        // Ignore storage quota errors
      }
    },
    [settings]
  );

  const resetSettings = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(SETTINGS_EVENT));
    } catch {
      // Ignore
    }
  }, []);

  const setConnectionState = useCallback(
    (status: ConnectionStatus, detail?: string) => {
      setConnectionStatus(status);
      if (detail) {
        setConnectionDetail(detail);
      }
    },
    []
  );

  const checkBackendConnection = useCallback(async () => {
    if (!isApiConfigured()) {
      setConnectionStatus("disconnected");
      setConnectionDetail(
        "NEXT_PUBLIC_API_URL is not configured. Running in standalone frontend mode."
      );
      return;
    }

    setConnectionStatus("connecting");
    setConnectionDetail("Checking FastAPI /health endpoint...");

    const result = await faceTrackApi.checkHealth();
    if (result.ok && result.data?.status === "ok") {
      setConnectionStatus("connected");
      setConnectionDetail(
        `Connected to FastAPI backend v${result.data.version}.`
      );
    } else {
      setConnectionStatus("disconnected");
      setConnectionDetail(
        result.error ?? "Unable to reach FastAPI AI backend."
      );
    }
  }, []);

  const value = useMemo<AppRuntimeContextValue>(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      connectionStatus,
      connectionDetail,
      setConnectionState,
      checkBackendConnection,
    }),
    [
      settings,
      updateSettings,
      resetSettings,
      connectionStatus,
      connectionDetail,
      setConnectionState,
      checkBackendConnection,
    ]
  );

  return (
    <AppRuntimeContext.Provider value={value}>
      {children}
    </AppRuntimeContext.Provider>
  );
}

export function useAppRuntime(): AppRuntimeContextValue {
  const ctx = useContext(AppRuntimeContext);
  if (!ctx) {
    throw new Error("useAppRuntime must be used inside AppRuntimeProvider");
  }
  return ctx;
}
