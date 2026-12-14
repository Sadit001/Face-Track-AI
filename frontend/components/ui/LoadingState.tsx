import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export function LoadingState({
  label = "Loading...",
  detail,
  className,
}: {
  label?: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center px-6 py-10",
        className
      )}
    >
      <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
      <p className="mt-3 text-sm font-medium text-text-primary">{label}</p>
      {detail && (
        <p className="mt-1 text-xs text-text-secondary max-w-sm">{detail}</p>
      )}
    </div>
  );
}
