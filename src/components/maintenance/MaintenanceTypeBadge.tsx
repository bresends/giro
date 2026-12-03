import { Badge } from "@/components/ui/badge";
import { MAINTENANCE_TYPE_LABELS, type MaintenanceType } from "./maintenanceLabels";

const TYPE_TONE: Record<MaintenanceType, string> = {
  preventive: "bg-giro-neutral text-giro-neutral-foreground",
  corrective: "bg-giro-warning-soft text-giro-warning-soft-foreground",
};

export function MaintenanceTypeBadge({ type }: { type: MaintenanceType }) {
  return (
    <Badge variant="secondary" className={TYPE_TONE[type]}>
      {MAINTENANCE_TYPE_LABELS[type]}
    </Badge>
  );
}
