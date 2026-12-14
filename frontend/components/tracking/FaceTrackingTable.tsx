"use client";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { formatConfidence } from "@/lib/utils";
import type { TrackedFaceRecord } from "@/types/face";

interface FaceTrackingTableProps {
  records: TrackedFaceRecord[];
  selectedFaceId: string;
  onSelectFace: (faceId: string) => void;
}

const statusVariantMap: Record<
  TrackedFaceRecord["trackingStatus"],
  "success" | "violet" | "warning" | "danger"
> = {
  active: "success",
  "re-identified": "violet",
  occluded: "warning",
  lost: "danger",
};

export function FaceTrackingTable({
  records,
  selectedFaceId,
  onSelectFace,
}: FaceTrackingTableProps) {
  return (
    <Card>
      <CardHeader
        title="Tracked Face Identifiers"
        subtitle="Select any row to inspect its SFace re-identification & tracking timeline"
        action={<Badge variant="demo">Demo Registry</Badge>}
      />
      <CardBody className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-elevated/60 text-text-muted">
                <th className="py-3 px-4 font-semibold">Face ID</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Confidence</th>
                <th className="py-3 px-4 font-semibold">First Seen</th>
                <th className="py-3 px-4 font-semibold">Last Seen</th>
                <th className="py-3 px-4 font-semibold">Re-ID Matches</th>
                <th className="py-3 px-4 font-semibold">Frames</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {records.map((record) => {
                const isSelected = record.faceId === selectedFaceId;
                return (
                  <tr
                    key={record.faceId}
                    onClick={() => onSelectFace(record.faceId)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-blue-500/[0.08]"
                        : "hover:bg-surface-elevated/50"
                    }`}
                  >
                    <td className="py-3 px-4 font-mono font-semibold text-text-primary whitespace-nowrap">
                      {record.faceId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Badge variant={statusVariantMap[record.trackingStatus]}>
                        {record.trackingStatus}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-text-primary whitespace-nowrap">
                      {formatConfidence(record.confidence)}
                    </td>
                    <td className="py-3 px-4 font-mono text-text-secondary whitespace-nowrap">
                      {record.firstSeen}
                    </td>
                    <td className="py-3 px-4 font-mono text-text-secondary whitespace-nowrap">
                      {record.lastSeen}
                    </td>
                    <td className="py-3 px-4 font-mono text-text-primary whitespace-nowrap">
                      {record.reidMatches}
                    </td>
                    <td className="py-3 px-4 font-mono text-text-secondary whitespace-nowrap">
                      {record.framesTracked.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
