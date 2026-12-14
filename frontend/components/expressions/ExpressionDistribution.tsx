import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EXPRESSION_META } from "@/lib/demo-data";
import { cn, formatConfidence } from "@/lib/utils";
import type { ExpressionDistributionItem } from "@/types/face";

export function ExpressionDistribution({
  items,
}: {
  items: ExpressionDistributionItem[];
}) {
  return (
    <Card>
      <CardHeader
        title="Expression Distribution"
        subtitle="Relative frequency of predicted facial appearance classes"
        action={<Badge variant="demo">Illustrative Data</Badge>}
      />
      <CardBody className="space-y-4">
        {items.map((item) => {
          const meta = EXPRESSION_META[item.category];
          return (
            <div key={item.category} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={cn("h-2.5 w-2.5 rounded-full", meta.barColor)}
                  />
                  <span className="font-semibold text-text-primary">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className="text-text-muted">
                    Avg conf {formatConfidence(item.avgConfidence)}
                  </span>
                  <span className="text-text-secondary">
                    {item.count.toLocaleString()}
                  </span>
                  <span className="w-9 text-right font-semibold text-text-primary">
                    {item.percentage}%
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className={cn("h-full rounded-full transition-all", meta.barColor)}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardBody>
    </Card>
  );
}
