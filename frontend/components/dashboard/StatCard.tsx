import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { DemoStatMetric } from "@/lib/demo-data";
import { Activity, Cpu, ScanFace, Smile } from "lucide-react";

const iconMap: Record<string, typeof ScanFace> = {
  "total-faces": ScanFace,
  "active-ids": Activity,
  "expressions-analyzed": Smile,
  "avg-fps": Cpu,
};

const accentMap: Record<
  DemoStatMetric["accent"],
  { iconBg: string; indicator: string }
> = {
  blue: {
    iconBg: "bg-blue-500/12 text-blue-400 border-blue-500/25",
    indicator: "bg-blue-500",
  },
  cyan: {
    iconBg: "bg-cyan-500/12 text-cyan-400 border-cyan-500/25",
    indicator: "bg-cyan-500",
  },
  violet: {
    iconBg: "bg-violet-500/12 text-violet-400 border-violet-500/25",
    indicator: "bg-violet-500",
  },
  emerald: {
    iconBg: "bg-emerald-500/12 text-emerald-400 border-emerald-500/25",
    indicator: "bg-emerald-500",
  },
};

export function StatCard({ metric }: { metric: DemoStatMetric }) {
  const Icon = iconMap[metric.id] ?? ScanFace;
  const styles = accentMap[metric.accent];

  return (
    <Card className="p-5 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
            styles.iconBg
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <Badge variant="demo">{metric.deltaLabel}</Badge>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium text-text-secondary">{metric.label}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-2xl font-semibold tracking-tight text-text-primary font-mono">
            {metric.value}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-text-muted">{metric.description}</p>
      </div>

      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-surface-muted">
        <div className={cn("h-full w-2/3 rounded-full opacity-75", styles.indicator)} />
      </div>
    </Card>
  );
}
