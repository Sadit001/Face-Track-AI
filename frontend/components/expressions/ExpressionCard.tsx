import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EXPRESSION_META } from "@/lib/demo-data";
import { cn, formatConfidence } from "@/lib/utils";
import type { ExpressionDistributionItem } from "@/types/face";

export function ExpressionCard({ item }: { item: ExpressionDistributionItem }) {
  const meta = EXPRESSION_META[item.category];

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold",
            meta.colorClass
          )}
        >
          {item.category}
        </span>
        <Badge variant="demo">{item.percentage}%</Badge>
      </div>

      <div>
        <p className="text-xl font-semibold font-mono text-text-primary">
          {item.count.toLocaleString()}
        </p>
        <p className="mt-1 text-xs text-text-secondary leading-relaxed">
          {meta.description}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-border-subtle pt-2.5 text-[11px] text-text-muted">
        <span>Mean Confidence</span>
        <span className="font-mono font-semibold text-text-primary">
          {formatConfidence(item.avgConfidence)}
        </span>
      </div>
    </Card>
  );
}
