"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronRight,
  Menu,
  RefreshCw,
  Settings,
  User,
  Wifi,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppRuntime } from "@/hooks/useAppSettings";
import { NAV_ITEMS } from "./Sidebar";

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const pathname = usePathname();
  const { connectionStatus, connectionDetail, checkBackendConnection } =
    useAppRuntime();

  const [openMenu, setOpenMenu] = useState<{
    path: string;
    which: "notif" | "profile";
  } | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const notifOpen =
    openMenu?.which === "notif" && openMenu.path === pathname;
  const profileOpen =
    openMenu?.which === "profile" && openMenu.path === pathname;

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const inNotif = notifRef.current?.contains(target) ?? false;
      const inProfile = profileRef.current?.contains(target) ?? false;
      if (!inNotif && !inProfile) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const connectionBadge =
    connectionStatus === "connected"
      ? {
          style:
            "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
          dot: "bg-emerald-400",
          label: "Connected",
          icon: Wifi,
        }
      : connectionStatus === "connecting"
        ? {
            style: "bg-amber-500/10 text-amber-400 border-amber-500/25",
            dot: "bg-amber-400 animate-pulse",
            label: "Connecting",
            icon: RefreshCw,
          }
        : {
            style: "bg-surface-elevated text-text-secondary border-border-strong",
            dot: "bg-slate-500",
            label: "Disconnected",
            icon: WifiOff,
          };

  const ConnectionIcon = connectionBadge.icon;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-surface/95 backdrop-blur-sm px-4 sm:px-6">
      {/* Left: Mobile trigger + Breadcrumb & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-text-secondary hover:text-text-primary cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-text-muted">
            <Link href="/" className="hover:text-text-secondary transition-colors">
              FaceTrack AI
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-text-secondary truncate">{currentNav.label}</span>
          </div>
          <h1 className="truncate text-base font-semibold tracking-tight text-text-primary leading-tight">
            {currentNav.label}
          </h1>
        </div>
      </div>

      {/* Right: Connection Status, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Connection Status Pill */}
        <button
          type="button"
          onClick={() => void checkBackendConnection()}
          title={`${connectionDetail} Click to test backend health.`}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-blue-500/40 cursor-pointer",
            connectionBadge.style
          )}
        >
          <span
            className={cn("h-2 w-2 rounded-full shrink-0", connectionBadge.dot)}
          />
          <ConnectionIcon
            className={cn(
              "h-3.5 w-3.5 hidden sm:block",
              connectionStatus === "connecting" && "animate-spin"
            )}
          />
          <span>{connectionBadge.label}</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setOpenMenu((prev) =>
                prev?.which === "notif" && prev.path === pathname
                  ? null
                  : { path: pathname, which: "notif" }
              );
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border-strong bg-surface shadow-xl p-3 z-40">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2 mb-2">
                <span className="text-xs font-semibold text-text-primary">
                  System Notices
                </span>
                <span className="text-[11px] text-text-muted">Frontend Phase</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-lg bg-surface-elevated border border-border-subtle p-2.5">
                  <p className="font-medium text-text-primary">
                    FastAPI Backend Disconnected
                  </p>
                  <p className="mt-0.5 text-text-secondary leading-relaxed">
                    {connectionDetail}
                  </p>
                </div>
                <div className="rounded-lg bg-surface-elevated border border-border-subtle p-2.5">
                  <p className="font-medium text-text-primary">
                    Local Webcam Ready
                  </p>
                  <p className="mt-0.5 text-text-secondary leading-relaxed">
                    Browser camera streaming is available on the Live Monitoring
                    page upon explicit user click.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setOpenMenu((prev) =>
                prev?.which === "profile" && prev.path === pathname
                  ? null
                  : { path: pathname, which: "profile" }
              );
            }}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            className="flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-2.5 text-xs font-medium text-text-primary hover:border-border-strong transition-colors cursor-pointer"
          >
            <User className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden md:inline">Researcher</span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-border-strong bg-surface shadow-xl p-2 z-40">
              <div className="border-b border-border-subtle px-2.5 py-2 mb-1">
                <p className="text-xs font-semibold text-text-primary">
                  Research Operator
                </p>
                <p className="text-[11px] text-text-muted">
                  FaceTrack AI • Local Session
                </p>
              </div>
              <Link
                href="/live-monitoring"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-text-secondary hover:bg-surface-elevated hover:text-text-primary"
              >
                <Wifi className="h-3.5 w-3.5 text-cyan-400" />
                Live Monitoring Console
              </Link>
              <Link
                href="/settings"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-text-secondary hover:bg-surface-elevated hover:text-text-primary"
              >
                <Settings className="h-3.5 w-3.5 text-text-muted" />
                Preferences & Privacy
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
