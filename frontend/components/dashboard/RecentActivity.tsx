import { Activity, CheckCircle2, ScanFace, Smile, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { ActivityEventItem } from "@/types/monitoring";

const eventIconMap: Record<
  ActivityEventItem["type"],
  { icon: typeof ScanFace; badgeClass: string }
> = {
  face_registered: {
    icon: UserPlus,
    badgeClass: "bg-cyan-500/12 text-cyan-400 border-cyan-500/25",
  },
  face_detected: {
    icon: ScanFace,
    badgeClass: "bg-blue-500/12 text-blue-400 border-blue-500/25",
  },
  expression_updated: {
    icon: Smile,
    badgeClass: "bg-violet-500/12 text-violet-400 border-violet-500/25",
  },
  session_completed: {
    icon: CheckCircle2,
    badgeClass: "bg-emerald-500/12 text-emerald-400 border-emerald-500/25",
  },
};

export function RecentActivity({ events }: { events: ActivityEventItem[] }) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Recent Activity"
        subtitle="Sample pipeline events illustrating tracking & expression logs"
        action={<Badge variant="demo">Demo Events</Badge>}
      />
      <CardBody className="flex-1 space-y-3">
        {events.map((event) => {
          const meta = eventIconMap[event.type] ?? {
            icon: Activity,
            badgeClass: "bg-surface-muted text-text-secondary border-border-subtle",
          };
          const Icon = meta.icon;

          return (
            <div
              key={event.id}
              className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-elevated/60 p-3.5"
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${meta.badgeClass}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-text-primary">
                    {event.title}
                  </p>
                  <span className="text-[11px] font-mono text-text-muted">
                    {event.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-xs text-text-secondary leading-relaxed">
                  {event.description}
                </p>
                {event.faceId && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge variant="neutral">ID: {event.faceId}</Badge>
                    {event.expression && (
                      <Badge variant="violet">{event.expression}</Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </CardBody>
    </Card>
  );
}
