"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutDashboard,
  ScanFace,
  Settings,
  Smile,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppRuntime } from "@/hooks/useAppSettings";

export interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: "/",
    icon: LayoutDashboard,
    description: "System summary & illustrative metrics",
  },
  {
    label: "Live Monitoring",
    href: "/live-monitoring",
    icon: Video,
    description: "Webcam feed & detection overlay",
  },
  {
    label: "Face Tracking",
    href: "/face-tracking",
    icon: ScanFace,
    description: "Anonymous Face IDs & SFace history",
  },
  {
    label: "Expression Analysis",
    href: "/expression-analysis",
    icon: Smile,
    description: "Facial appearance classification",
  },
  {
    label: "Activity History",
    href: "/activity-history",
    icon: History,
    description: "Recorded monitoring sessions",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Camera, overlay & privacy options",
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { connectionStatus } = useAppRuntime();

  const statusMeta =
    connectionStatus === "connected"
      ? {
          dot: "bg-emerald-400",
          label: "Backend Connected",
          text: "text-emerald-400",
        }
      : connectionStatus === "connecting"
        ? {
            dot: "bg-amber-400 animate-pulse",
            label: "Connecting...",
            text: "text-amber-400",
          }
        : {
            dot: "bg-slate-500",
            label: "Backend Offline",
            text: "text-text-secondary",
          };

  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-surface border-r border-border-subtle">
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border-subtle px-4",
            isCompact ? "justify-center" : "justify-between"
          )}
        >
          <Link
            href="/"
            onClick={isMobileDrawer ? onCloseMobile : undefined}
            className="flex items-center gap-3 min-w-0"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/25 via-cyan-500/20 to-violet-600/25 border border-blue-500/30 text-cyan-400">
              <ScanFace className="h-5 w-5" />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-text-primary">
                  FaceTrack AI
                </p>
                <p className="truncate text-[11px] text-text-secondary">
                  Facial Intelligence Platform
                </p>
              </div>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-text-secondary hover:bg-surface-elevated hover:text-text-primary cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={cn(
                "hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-border-subtle text-text-secondary hover:bg-surface-elevated hover:text-text-primary transition-colors cursor-pointer",
                isCompact && "ml-0"
              )}
            >
              {collapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Primary Sidebar Navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        >
          {!isCompact && (
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
              Workspace
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobileDrawer ? onCloseMobile : undefined}
                title={isCompact ? item.label : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 border",
                  isCompact && "justify-center px-2",
                  isActive
                    ? "bg-blue-500/12 text-blue-400 border-blue-500/25 shadow-xs"
                    : "text-text-secondary border-transparent hover:bg-surface-elevated hover:text-text-primary"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    isActive
                      ? "text-cyan-400"
                      : "text-text-muted group-hover:text-text-primary"
                  )}
                />
                {!isCompact && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Status, Version & Profile */}
        <div className="border-t border-border-subtle p-3 space-y-2.5">
          {!isCompact ? (
            <div className="rounded-xl bg-surface-elevated border border-border-subtle px-3 py-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn("h-2 w-2 rounded-full shrink-0", statusMeta.dot)}
                  />
                  <span className={cn("text-xs font-medium truncate", statusMeta.text)}>
                    {statusMeta.label}
                  </span>
                </div>
                <Activity className="h-3.5 w-3.5 text-text-muted shrink-0" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-text-muted">
                <span>Frontend Build</span>
                <span className="font-mono">v0.1.0</span>
              </div>
            </div>
          ) : (
            <div
              title={`${statusMeta.label} • v0.1.0`}
              className="flex justify-center py-1"
            >
              <span className={cn("h-2.5 w-2.5 rounded-full", statusMeta.dot)} />
            </div>
          )}

          {/* User Profile Area */}
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-2.5 py-2 bg-surface-elevated/50 border border-border-subtle",
              isCompact && "justify-center px-1"
            )}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-blue-500/30 text-xs font-semibold text-blue-300">
              RO
            </div>
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-text-primary">
                  Research Operator
                </p>
                <p className="truncate text-[11px] text-text-muted">
                  CV Lab • Local Mode
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-[width] duration-200 ease-out",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[82vw] h-full">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
