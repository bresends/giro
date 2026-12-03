import { Badge } from "@/components/ui/badge";

interface VehicleActivityBadgeProps {
  inMaintenance: boolean;
}

export function VehicleActivityBadge({ inMaintenance }: VehicleActivityBadgeProps) {
  if (inMaintenance) {
    return (
      <Badge variant="secondary" className="bg-giro-warning text-giro-warning-foreground">
        Em manutenção
      </Badge>
    );
  }

  return (
    <Badge variant="secondary" className="bg-giro-success-soft text-giro-success-soft-foreground">
      Ativa
    </Badge>
  );
}
