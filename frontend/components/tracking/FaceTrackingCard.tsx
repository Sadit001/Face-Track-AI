"use client";

import { Clock, Eye, Repeat, ScanFace } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatConfidence } from "@/lib/utils";
import type { TrackedFaceRecord } from "@/types/face";

interface FaceTrackingCardProps {
  record: TrackedFaceRecord;
  selected: boolean;
  onSelect: () => void;
}

const statusVariantMap: Record<
  TrackedFaceRecord["trackingStatus"],
  "success" | "violet" | "warning" | "danger"
> = {
  active: "success",
  "re-identified": "violet",
  occluded: "warning",
  lost: "danger",
};

export function FaceTrackingCard({
  record,
  selected,
  onSelect,
}: FaceTrackingCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
        selected
          ? "border-blue-500/50 bg-blue-500/[0.07]"
          : "border-border-subtle bg-surface hover:border-border-strong"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-elevated border border-border-subtle text-cyan-400">
            <ScanFace className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold font-mono text-text-primary">
              {record.faceId}
            </p>
            <p className="text-[11px] text-text-muted">
              {record.embeddingDimension}D SFace vector
            </p>
          </div>
        </div>

        <Badge variant={statusVariantMap[record.trackingStatus]}>
          {record.trackingStatus}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-lg bg-surface-elevated px-2.5 py-2 border border-border-subtle">
          <span className="text-[11px] text-text-muted">Confidence</span>
          <p className="mt-0.5 font-mono font-semibold text-text-primary">
            {formatConfidence(record.confidence)}
          </p>
        </div>
        <div className="rounded-lg bg-surface-elevated px-2.5 py-2 border border-border-subtle">
          <span className="text-[11px] text-text-muted">Appearance</span>
          <p className="mt-0.5 font-medium text-text-primary">
            {record.dominantExpression}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1">
          <Eye className="h-3 w-3 text-text-muted" />
          {record.blinkCount} blinks
        </span>
        <span className="inline-flex items-center gap-1">
          <Repeat className="h-3 w-3 text-text-muted" />
          {record.reidMatches} re-IDs
        </span>
        <span className="inline-flex items-center gap-1 font-mono">
          <Clock className="h-3 w-3 text-text-muted" />
          {record.lastSeen.split(" ")[1] ?? record.lastSeen}
        </span>
      </div>
    </button>
  );
}
