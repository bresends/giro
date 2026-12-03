import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { MAINTENANCE_STATUS_LABELS, type MaintenanceStatus } from "./maintenanceLabels";

const STATUS_TONE: Record<MaintenanceStatus, string> = {
  awaiting_ceman: "bg-giro-neutral text-giro-neutral-foreground",
  in_progress: "bg-giro-warning text-giro-warning-foreground",
  completed: "bg-giro-success-soft text-giro-success-soft-foreground",
  cancelled: "bg-giro-accent-soft text-giro-accent-soft-foreground",
};

export function MaintenanceStatusBadge({ status, className }: { status: MaintenanceStatus; className?: string }) {
  return (
    <Badge variant="secondary" className={cn(STATUS_TONE[status], className)}>
      {MAINTENANCE_STATUS_LABELS[status]}
    </Badge>
  );
}
