"use client";

import { useMemo, useState } from "react";
import { Calendar, Eye, Filter, History, RotateCcw, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { EmptyState } from "@/components/ui/EmptyState";
import { DEMO_ACTIVITY_SESSIONS } from "@/lib/demo-data";
import { formatDuration } from "@/lib/utils";
import type { ActivitySessionRecord } from "@/types/monitoring";

const EVENT_TYPES: Array<"All" | ActivitySessionRecord["eventType"]> = [
  "All",
  "Multi-Face Tracking",
  "Expression Analysis",
  "Re-Identification",
  "System Calibration",
];

export default function ActivityHistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState<
    "All" | ActivitySessionRecord["eventType"]
  >("All");
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    DEMO_ACTIVITY_SESSIONS[0]?.id ?? ""
  );

  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DEMO_ACTIVITY_SESSIONS.filter((session) => {
      if (dateFilter && session.sessionDate !== dateFilter) {
        return false;
      }
      if (eventTypeFilter !== "All" && session.eventType !== eventTypeFilter) {
        return false;
      }
      if (query) {
        const haystack = [
          session.id,
          session.eventType,
          session.notes,
          session.dominantExpression,
          ...session.faceIds,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [dateFilter, eventTypeFilter, searchQuery]);

  const selectedSession =
    filteredSessions.find((s) => s.id === selectedSessionId) ??
    filteredSessions[0] ??
    null;

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    dateFilter.length > 0 ||
    eventTypeFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setDateFilter("");
    setEventTypeFilter("All");
  };

  return (
    <div className="space-y-6">
      <DemoBanner
        title="Session Activity History (Local Demo Data)"
        description="These sample session records demonstrate how FastAPI monitoring logs will be searched and audited. No permanent database is active in this frontend phase."
      />

      {/* Search & Filters */}
      <Card>
        <CardBody className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search session ID, Face ID, or notes..."
                aria-label="Search sessions"
                className="h-9 w-full rounded-lg border border-border-subtle bg-surface-elevated pl-9 pr-3 text-xs text-text-primary placeholder:text-text-muted focus:border-blue-500/50 focus:outline-none"
              />
            </div>

            {/* Date Filter */}
            <div className="md:col-span-3 relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by session date"
                className="h-9 w-full rounded-lg border border-border-subtle bg-surface-elevated pl-9 pr-3 text-xs text-text-primary focus:border-blue-500/50 focus:outline-none"
              />
            </div>

            {/* Event Type Filter */}
            <div className="md:col-span-4 flex items-center gap-2">
              <div className="relative flex-1">
                <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
                <select
                  value={eventTypeFilter}
                  onChange={(e) =>
                    setEventTypeFilter(
                      e.target.value as
                        | "All"
                        | ActivitySessionRecord["eventType"]
                    )
                  }
                  aria-label="Filter by event type"
                  className="h-9 w-full rounded-lg border border-border-subtle bg-surface-elevated pl-9 pr-3 text-xs text-text-primary focus:border-blue-500/50 focus:outline-none"
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type === "All" ? "All Event Types" : type}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Main Content: Responsive Table + Session Detail Panel */}
      {filteredSessions.length === 0 ? (
        <EmptyState
          icon={<History className="h-5 w-5" />}
          title="No Matching Sessions Found"
          description="No demonstration monitoring sessions match your current search or filter criteria."
          action={
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Clear All Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Responsive Table */}
          <div className="xl:col-span-8">
            <Card>
              <CardHeader
                title="Recorded Monitoring Sessions"
                subtitle={`Showing ${filteredSessions.length} of ${DEMO_ACTIVITY_SESSIONS.length} demonstration sessions`}
                action={<Badge variant="demo">Demo Records</Badge>}
              />
              <CardBody className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-border-subtle bg-surface-elevated/60 text-text-muted">
                        <th className="py-3 px-4 font-semibold">Session</th>
                        <th className="py-3 px-4 font-semibold">Date</th>
                        <th className="py-3 px-4 font-semibold">Duration</th>
                        <th className="py-3 px-4 font-semibold">Faces</th>
                        <th className="py-3 px-4 font-semibold">Unique IDs</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Details
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {filteredSessions.map((session) => {
                        const isSelected = selectedSession?.id === session.id;
                        const statusVariant = session.analysisStatus.startsWith(
                          "Completed"
                        )
                          ? "success"
                          : session.analysisStatus.startsWith("Interrupted")
                            ? "warning"
                            : "neutral";

                        return (
                          <tr
                            key={session.id}
                            onClick={() => setSelectedSessionId(session.id)}
                            className={`transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-blue-500/[0.08]"
                                : "hover:bg-surface-elevated/50"
                            }`}
                          >
                            <td className="py-3 px-4 whitespace-nowrap">
                              <p className="font-mono font-semibold text-text-primary">
                                {session.id}
                              </p>
                              <p className="text-[11px] text-text-muted">
                                {session.eventType}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-mono text-text-secondary whitespace-nowrap">
                              {session.sessionDate}
                            </td>
                            <td className="py-3 px-4 font-mono text-text-primary whitespace-nowrap">
                              {formatDuration(session.durationSeconds)}
                            </td>
                            <td className="py-3 px-4 font-mono text-text-primary whitespace-nowrap">
                              {session.facesDetected}
                            </td>
                            <td className="py-3 px-4 font-mono text-text-primary whitespace-nowrap">
                              {session.uniqueFaceIds}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <Badge variant={statusVariant}>
                                {session.analysisStatus}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedSessionId(session.id);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-text-primary hover:border-blue-500/40 cursor-pointer"
                              >
                                <Eye className="h-3 w-3 text-cyan-400" />
                                Inspect
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Session Details Panel */}
          <div className="xl:col-span-4">
            {selectedSession && (
              <Card>
                <CardHeader
                  title={`Session Details: ${selectedSession.id}`}
                  subtitle={`${selectedSession.sessionDate} • ${selectedSession.startTime}`}
                  action={<Badge variant="demo">Demo</Badge>}
                />
                <CardBody className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
                      <p className="text-[11px] text-text-muted">Duration</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-text-primary">
                        {formatDuration(selectedSession.durationSeconds)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
                      <p className="text-[11px] text-text-muted">Mean FPS</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-text-primary">
                        {selectedSession.avgFps.toFixed(1)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
                      <p className="text-[11px] text-text-muted">
                        Dominant Class
                      </p>
                      <p className="mt-0.5 font-semibold text-text-primary">
                        {selectedSession.dominantExpression}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
                      <p className="text-[11px] text-text-muted">Event Type</p>
                      <p className="mt-0.5 font-semibold text-text-primary truncate">
                        {selectedSession.eventType}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-3.5 space-y-1.5">
                    <p className="font-semibold text-text-primary">
                      Session Notes
                    </p>
                    <p className="text-text-secondary leading-relaxed">
                      {selectedSession.notes}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-semibold text-text-primary">
                      Associated Anonymous Face IDs
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSession.faceIds.map((id) => (
                        <Badge key={id} variant="info">
                          <span className="font-mono">{id}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardBody>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
