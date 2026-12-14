import { Info } from "lucide-react";
import { Badge } from "./Badge";

export function DemoBanner({
  title = "Illustrative Demo Data",
  description,
}: {
  title?: string;
  description: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.06] px-4 py-3">
      <div className="flex items-start gap-3 min-w-0">
        <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">
              {title}
            </span>
            <Badge variant="demo">Demo Mode</Badge>
          </div>
          <p className="mt-0.5 text-xs text-text-secondary leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
