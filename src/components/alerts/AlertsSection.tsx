import { AlertCard, type MaintenanceAlert } from "./AlertCard";

const SEVERITY_ORDER = ["critical", "high", "medium", "low"] as const;

export function AlertsSection({ alerts }: { alerts: MaintenanceAlert[] }) {
  const sorted = [...alerts].sort(
    (a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity),
  );
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {sorted.map((alert) => (
        <li key={`${alert.vehicleId}-${alert.type}`}>
          <AlertCard alert={alert} />
        </li>
      ))}
    </ul>
  );
}
