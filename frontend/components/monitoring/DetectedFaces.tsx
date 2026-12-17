
import { Crosshair, Eye, ScanFace, Smile } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { EXPRESSION_META } from "@/lib/demo-data";
import { formatConfidence } from "@/lib/utils";
import type { DetectedFace } from "@/types/face";

export function DetectedFaces({ faces }: { faces: DetectedFace[] }) {
  const hasDemo = faces.some((f) => f.isDemo);

  return (
    <Card>
      <CardHeader
        title="Detected Faces"
        subtitle="Multi-face tracking slots ready for WebSocket stream"
        action={
          hasDemo ? (
            <Badge variant="demo">{faces.length} Demo Slots</Badge>
          ) : (
            <Badge variant="neutral">{faces.length} Active</Badge>
          )
        }
      />

      <CardBody>
        {faces.length === 0 ? (
          <EmptyState
            icon={<ScanFace className="h-5 w-5" />}
            title="No Live Detections"
            description="Detection slots populate automatically once the FastAPI WebSocket pipeline streams face frames. Enable Demo Overlay Preview to inspect the multi-face card layout."
            className="py-8"
          />
        ) : (
          <div className="space-y-3">
            {faces.map((face) => {
              const exprMeta = EXPRESSION_META[face.expression];

              const expressionColorClass =
                exprMeta?.colorClass ??
                "text-slate-400 bg-slate-500/10 border-slate-500/25";

              const statusVariant =
                face.trackingStatus === "active"
                  ? "success"
                  : face.trackingStatus === "re-identified"
                    ? "violet"
                    : face.trackingStatus === "occluded"
                      ? "warning"
                      : "danger";

              return (
                <div
                  key={face.faceId}
                  className="rounded-xl border border-border-subtle bg-surface-elevated/70 p-3.5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold font-mono text-text-primary">
                        {face.faceId}
                      </span>
                      {face.isDemo && <Badge variant="demo">Mock</Badge>}
                    </div>

                    <Badge variant={statusVariant}>
                      {face.trackingStatus}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg bg-surface px-2.5 py-2 border border-border-subtle">
                      <p className="text-[11px] text-text-muted">
                        Confidence
                      </p>
                      <p className="mt-0.5 font-mono font-semibold text-text-primary">
                        {formatConfidence(face.confidence)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-surface px-2.5 py-2 border border-border-subtle">
                      <p className="text-[11px] text-text-muted">
                        Expression
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <Smile className="h-3.5 w-3.5 text-cyan-400" />
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium border ${expressionColorClass}`}
                        >
                          {face.expression}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-surface px-2.5 py-2 border border-border-subtle">
                      <p className="text-[11px] text-text-muted">
                        Position
                      </p>
                      <p className="mt-0.5 font-medium text-text-primary flex items-center gap-1">
                        <Crosshair className="h-3 w-3 text-text-muted" />
                        {face.position.zone}
                      </p>
                    </div>

                    <div className="rounded-lg bg-surface px-2.5 py-2 border border-border-subtle">
                      <p className="text-[11px] text-text-muted">
                        Blinks / Landmarks
                      </p>
                      <p className="mt-0.5 font-mono text-text-primary flex items-center gap-1">
                        <Eye className="h-3 w-3 text-text-muted" />
                        {face.metrics?.blinkCount ?? 0} •{" "}
                        {face.landmarks.length} pts
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
