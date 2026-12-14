"use client";

import { useState } from "react";
import { Activity, Repeat, ScanFace, ShieldAlert } from "lucide-react";
import { FaceTrackingCard } from "@/components/tracking/FaceTrackingCard";
import { FaceTrackingTable } from "@/components/tracking/FaceTrackingTable";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { DEMO_TRACKED_FACES } from "@/lib/demo-data";
import { formatConfidence } from "@/lib/utils";

export default function FaceTrackingPage() {
  const [selectedFaceId, setSelectedFaceId] = useState<string>(
    DEMO_TRACKED_FACES[0]?.faceId ?? ""
  );
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredFaces =
    statusFilter === "all"
      ? DEMO_TRACKED_FACES
      : DEMO_TRACKED_FACES.filter((f) => f.trackingStatus === statusFilter);

  const activeSelected =
    DEMO_TRACKED_FACES.find((f) => f.faceId === selectedFaceId) ??
    DEMO_TRACKED_FACES[0];

  const activeCount = DEMO_TRACKED_FACES.filter(
    (f) => f.trackingStatus === "active" || f.trackingStatus === "re-identified"
  ).length;
  const totalReid = DEMO_TRACKED_FACES.reduce((acc, f) => acc + f.reidMatches, 0);

  return (
    <div className="space-y-6">
      <DemoBanner
        title="Anonymous Face Tracking Registry (Demo Data)"
        description="Face IDs represent anonymous SFace embedding tracking identifiers, not verified personal identities. Live tracking populates once the FastAPI backend is connected."
      />

      {/* Privacy & Identifier Clarification */}
      <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-xs text-text-secondary">
        <ShieldAlert className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-text-primary">
            Identity Boundary:
          </span>{" "}
          FaceTrack AI assigns ephemeral session identifiers (e.g.{" "}
          <span className="font-mono text-text-primary">FT-1041</span>) from
          SFace feature vectors for multi-frame continuity. No personal names or
          civil identities are stored or displayed without explicit authorized
          backend identity mapping.
        </p>
      </div>

      {/* Overview Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary">
              Tracked Face IDs (Demo)
            </span>
            <ScanFace className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold font-mono text-text-primary">
            {DEMO_TRACKED_FACES.length}
          </p>
          <p className="mt-1 text-[11px] text-text-muted">
            Concurrent multi-subject demonstration slots
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary">
              Active / Re-Identified
            </span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold font-mono text-text-primary">
            {activeCount}
          </p>
          <p className="mt-1 text-[11px] text-text-muted">
            Subjects currently locked in demo feed
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary">
              SFace Re-ID Matches
            </span>
            <Repeat className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold font-mono text-text-primary">
            {totalReid}
          </p>
          <p className="mt-1 text-[11px] text-text-muted">
            Cross-occlusion embedding recoveries
          </p>
        </Card>
      </section>

      {/* Filter Bar + Multi-Face Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-text-primary">
            Simultaneous Face ID Slots
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            {["all", "active", "re-identified", "occluded", "lost"].map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                    statusFilter === status
                      ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
                      : "border-border-subtle bg-surface text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {filteredFaces.map((record) => (
            <FaceTrackingCard
              key={record.faceId}
              record={record}
              selected={record.faceId === activeSelected?.faceId}
              onSelect={() => setSelectedFaceId(record.faceId)}
            />
          ))}
        </div>
      </section>

      {/* Table + Selected Face Tracking History */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <FaceTrackingTable
            records={filteredFaces}
            selectedFaceId={activeSelected?.faceId ?? ""}
            onSelectFace={setSelectedFaceId}
          />
        </div>

        <div className="xl:col-span-4">
          {activeSelected && (
            <Card>
              <CardHeader
                title={`Tracking History: ${activeSelected.faceId}`}
                subtitle={`Confidence ${formatConfidence(
                  activeSelected.confidence
                )} • ${activeSelected.framesTracked.toLocaleString()} frames`}
                action={<Badge variant="demo">Demo</Badge>}
              />
              <CardBody className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-border-subtle bg-surface-elevated p-2.5">
                    <p className="text-[11px] text-text-muted">First Seen</p>
                    <p className="mt-0.5 font-mono text-text-primary">
                      {activeSelected.firstSeen}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface-elevated p-2.5">
                    <p className="text-[11px] text-text-muted">Last Seen</p>
                    <p className="mt-0.5 font-mono text-text-primary">
                      {activeSelected.lastSeen}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  {activeSelected.history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="neutral">{item.event}</Badge>
                        <span className="font-mono text-[11px] text-text-muted">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-1.5 text-text-secondary leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
