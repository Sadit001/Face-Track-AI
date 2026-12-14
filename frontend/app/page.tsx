import Link from "next/link";
import { ArrowRight, Cpu, Video } from "lucide-react";
import { ExpressionChart } from "@/components/dashboard/ExpressionChart";
import { MonitoringPreview } from "@/components/dashboard/MonitoringPreview";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StatCard } from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/ui/DemoBanner";
import {
  DEMO_EXPRESSION_DISTRIBUTION,
  DEMO_OVERVIEW_STATS,
  DEMO_RECENT_ACTIVITY,
} from "@/lib/demo-data";

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <section className="rounded-2xl border border-border-subtle bg-surface p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">
                <Cpu className="h-3 w-3" />
                YuNet • MediaPipe • SFace • MobileFaceNet Ready
              </Badge>
              <Badge variant="demo">Frontend Standalone Phase</Badge>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              FaceTrack AI Dashboard
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Real-time facial detection, tracking, and expression analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/live-monitoring">
              <Button size="lg">
                <Video className="h-4 w-4" />
                Start Live Monitoring
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="secondary" size="lg">
                Configure Workspace
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <DemoBanner
        title="Demonstration Metrics Active"
        description="The Python FastAPI AI backend is not connected in this phase. Overview metrics, recent events, and expression distributions below are illustrative demonstration values."
      />

      {/* Statistics Cards */}
      <section aria-label="Key Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {DEMO_OVERVIEW_STATS.map((metric) => (
          <StatCard key={metric.id} metric={metric} />
        ))}
      </section>

      {/* Preview + Expression Distribution */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <MonitoringPreview />
        </div>
        <div className="xl:col-span-5">
          <ExpressionChart data={DEMO_EXPRESSION_DISTRIBUTION} />
        </div>
      </section>

      {/* Recent Activity */}
      <section>
        <RecentActivity events={DEMO_RECENT_ACTIVITY} />
      </section>
    </div>
  );
}
