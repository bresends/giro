import { Link } from "react-router-dom";
import { Id } from "../../../convex/_generated/dataModel";
import { formatKm } from "@/lib/giro";
import { cn } from "@/lib/utils";

export interface MaintenanceAlert {
  vehicleId: Id<"vehicles">;
  vehiclePrefix: string;
  vehiclePlate: string;
  type: "maintenance_overdue" | "maintenance_soon" | "in_maintenance_too_long";
  severity: "critical" | "high" | "medium" | "low";
  message: string;
  details: string;
  currentKm?: number;
  nextMaintenanceKm?: number;
  daysInMaintenance?: number;
}

const SEVERITY = {
  critical: { label: "Crítico", chip: "bg-giro-accent text-white" },
  high: { label: "Alto", chip: "bg-giro-warning text-giro-warning-foreground" },
  medium: { label: "Médio", chip: "bg-giro-warning-soft text-giro-warning-soft-foreground" },
  low: { label: "Baixo", chip: "bg-giro-neutral text-giro-neutral-foreground" },
} as const;

export function AlertCard({ alert }: { alert: MaintenanceAlert }) {
  const severity = SEVERITY[alert.severity];
  return (
    <Link
      to={`/vehicles/${alert.vehicleId}`}
      className="flex h-full flex-col gap-3 rounded-[20px] bg-white p-5 transition-colors hover:bg-giro-surface-2 focus-visible:outline-2 focus-visible:outline-giro-accent"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[17px] font-semibold">{alert.vehiclePrefix}</span>
          <span className="text-xs text-giro-muted">{alert.vehiclePlate}</span>
        </div>
        <span className={cn("inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold", severity.chip)}>
          {severity.label}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">{alert.message}</p>
        <p className="text-[13px] text-giro-muted">{alert.details}</p>
      </div>
      {(alert.currentKm !== undefined && alert.nextMaintenanceKm !== undefined) || alert.daysInMaintenance !== undefined ? (
        <dl className="mt-auto grid grid-cols-2 gap-3 rounded-2xl bg-giro-surface-2 px-4 py-3">
          {alert.currentKm !== undefined && alert.nextMaintenanceKm !== undefined && (
            <>
              <div>
                <dt className="text-xs text-giro-muted">KM atual</dt>
                <dd className="text-sm font-semibold tabular-nums">{formatKm(alert.currentKm, true)}</dd>
              </div>
              <div>
                <dt className="text-xs text-giro-muted">Próxima revisão</dt>
                <dd className="text-sm font-semibold tabular-nums">{formatKm(alert.nextMaintenanceKm, true)}</dd>
              </div>
            </>
          )}
          {alert.daysInMaintenance !== undefined && (
            <div>
              <dt className="text-xs text-giro-muted">Em manutenção há</dt>
              <dd className="text-sm font-semibold tabular-nums">{alert.daysInMaintenance} dias</dd>
            </div>
          )}
        </dl>
      ) : null}
    </Link>
  );
}
