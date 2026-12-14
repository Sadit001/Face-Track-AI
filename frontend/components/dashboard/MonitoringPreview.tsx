import Link from "next/link";
import { ArrowRight, CameraOff, ScanFace, Video } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function MonitoringPreview() {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Monitoring Preview"
        subtitle="Camera stays inactive until explicitly started on Live Monitoring"
        action={<Badge variant="neutral">Camera Idle</Badge>}
      />
      <CardBody className="flex flex-1 flex-col justify-between gap-4">
        {/* Empty Webcam Viewport Placeholder */}
        <div className="relative flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-[#050810] px-6 text-center overflow-hidden">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border-subtle bg-surface-elevated text-text-secondary">
            <CameraOff className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-200">
            No Active Video Stream
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-400">
            Webcam permission is never requested automatically. Open Live
            Monitoring to activate your camera feed.
          </p>
        </div>

        {/* Status Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-border-subtle bg-surface-elevated p-3.5">
          <div>
            <p className="text-[11px] text-text-muted">Camera Status</p>
            <p className="mt-0.5 text-xs font-medium text-text-primary flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
              Inactive
            </p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted">Detected Faces (Live)</p>
            <p className="mt-0.5 text-xs font-medium text-text-primary font-mono flex items-center gap-1.5">
              <ScanFace className="h-3.5 w-3.5 text-cyan-400" />
              0 faces
            </p>
          </div>
          <div className="flex sm:justify-end items-center">
            <Link href="/live-monitoring" className="w-full sm:w-auto">
              <Button size="sm" className="w-full sm:w-auto">
                <Video className="h-3.5 w-3.5" />
                Start Monitoring
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
