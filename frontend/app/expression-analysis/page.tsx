"use client";

import { useState } from "react";
import { AlertCircle, Info, Smile } from "lucide-react";
import { ExpressionCard } from "@/components/expressions/ExpressionCard";
import { ExpressionDistribution } from "@/components/expressions/ExpressionDistribution";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { DemoBanner } from "@/components/ui/DemoBanner";
import { useAppRuntime } from "@/hooks/useAppSettings";
import {
  DEMO_EXPRESSION_DISTRIBUTION,
  DEMO_EXPRESSION_EVENTS,
  EXPRESSION_META,
} from "@/lib/demo-data";
import { formatConfidence } from "@/lib/utils";
import type { ExpressionCategory } from "@/types/face";

const CATEGORIES: Array<"All" | ExpressionCategory> = [
  "All",
  "Happy",
  "Sad",
  "Angry",
  "Surprise",
  "Neutral",
];

export default function ExpressionAnalysisPage() {
  const { connectionStatus } = useAppRuntime();
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ExpressionCategory
  >("All");

  const filteredEvents =
    selectedCategory === "All"
      ? DEMO_EXPRESSION_EVENTS
      : DEMO_EXPRESSION_EVENTS.filter(
          (evt) => evt.expression === selectedCategory
        );

  return (
    <div className="space-y-6">
      <DemoBanner
        title="Expression Classification Workspace (Demo Data)"
        description="Sample distributions and classification events illustrate how MobileFaceNet / expression outputs are organized once the FastAPI inference pipeline is connected."
      />

      {/* Scientific Clarity Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-violet-500/25 bg-violet-500/[0.06] px-4 py-3 text-xs">
        <Info className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
        <p className="text-text-secondary leading-relaxed">
          <span className="font-semibold text-text-primary">
            Model Interpretation Note:
          </span>{" "}
          Expression labels (Happy, Sad, Angry, Surprise, Neutral) represent
          computer-vision predictions of visible facial appearance and landmark
          geometry, not verified internal emotional or psychological states.
        </p>
      </div>

      {/* Analysis Status Strip */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="font-medium text-text-primary">
              Analysis Pipeline Status:
            </span>
            <span className="text-text-secondary">
              {connectionStatus === "connected"
                ? "Connected to FastAPI Inference Server"
                : "Backend Disconnected — Showing Illustrative Demo Metrics"}
            </span>
          </div>
          <Badge variant={connectionStatus === "connected" ? "success" : "warning"}>
            {connectionStatus === "connected" ? "Live Stream" : "Demo Mode"}
          </Badge>
        </div>
      </Card>

      {/* 5 Expression Category Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {DEMO_EXPRESSION_DISTRIBUTION.map((item) => (
          <ExpressionCard key={item.category} item={item} />
        ))}
      </section>

      {/* Chart + Recent Expression Events */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6">
          <ExpressionDistribution items={DEMO_EXPRESSION_DISTRIBUTION} />
        </div>

        <div className="xl:col-span-6">
          <Card>
            <CardHeader
              title="Recent Expression Events"
              subtitle="Per-Face-ID appearance transitions and smile triggers"
              action={<Badge variant="demo">Demo Events</Badge>}
            />
            <CardBody className="space-y-4">
              {/* Category Filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      selectedCategory === category
                        ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
                        : "border-border-subtle bg-surface-elevated text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {filteredEvents.map((evt) => {
                  const meta = EXPRESSION_META[evt.expression];
                  return (
                    <div
                      key={evt.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-elevated/70 px-3.5 py-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface border border-border-subtle text-cyan-400">
                          <Smile className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-semibold text-text-primary">
                              {evt.faceId}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 text-[11px] font-medium ${meta.colorClass}`}
                            >
                              {evt.expression}
                            </span>
                            {evt.isSmileDetected && (
                              <Badge variant="success">Smile Detected</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-text-muted">
                            Confidence:{" "}
                            <span className="font-mono text-text-secondary">
                              {formatConfidence(evt.confidence)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <span className="font-mono text-[11px] text-text-muted">
                        {evt.timestamp}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </div>
      </section>
    </div>
  );
}
