import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EXPRESSION_META } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { ExpressionDistributionItem } from "@/types/face";

export function ExpressionChart({
  data,
  title = "Expression Distribution",
  subtitle = "Illustrative breakdown across 5 facial appearance classes",
}: {
  data: ExpressionDistributionItem[];
  title?: string;
  subtitle?: string;
}) {
  const totalCount = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card>
      <CardHeader
        title={title}
        subtitle={subtitle}
        action={<Badge variant="demo">Illustrative Data</Badge>}
      />
      <CardBody className="space-y-4">
        {/* Stacked Proportion Bar */}
        <div className="space-y-2">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-muted p-0.5 gap-0.5">
            {data.map((item) => {
              const meta = EXPRESSION_META[item.category];
              return (
                <div
                  key={item.category}
                  style={{ width: `${item.percentage}%` }}
                  title={`${item.category}: ${item.percentage}%`}
                  className={cn("h-full rounded-full transition-all", meta.barColor)}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>Total illustrative samples: {totalCount.toLocaleString()}</span>
            <span>Model appearance predictions (Demo)</span>
          </div>
        </div>

        {/* Category Rows */}
        <div className="space-y-3 pt-1">
          {data.map((item) => {
            const meta = EXPRESSION_META[item.category];
            return (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn("h-2.5 w-2.5 rounded-full", meta.barColor)}
                    />
                    <span className="font-medium text-text-primary">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-text-muted">
                      {item.count.toLocaleString()}
                    </span>
                    <span className="w-9 text-right font-semibold text-text-primary">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className={cn("h-full rounded-full", meta.barColor)}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardBody>
    </Card>
  );
}
