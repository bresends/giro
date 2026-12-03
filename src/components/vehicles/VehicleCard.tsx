import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { VehicleIllustration } from "@/components/giro/VehicleIllustration";
import { formatKm } from "@/lib/giro";
import { VehicleActivityBadge } from "./VehicleActivityBadge";
import { VehicleServiceBadge } from "./VehicleServiceBadge";
import { Id } from "../../../convex/_generated/dataModel";

export interface VehicleCardData {
  _id: Id<"vehicles">;
  plate: string;
  brand: string;
  model: string;
  year: number;
  operationalPrefix: string;
  currentKm: number;
  ownershipType: "propria" | "locada";
  serviceType: "operational" | "backup";
  inMaintenance: boolean;
  maintenanceLocation?: string;
  type?: {
    name: string;
    description: string;
  };
}

/** Card de viatura no formato dos cards da guarita: prefixo, ilustração e dados em linha. */
export function VehicleCard({ vehicle }: { vehicle: VehicleCardData }) {
  return (
    <Link
      to={`/vehicles/${vehicle._id}`}
      className="flex h-full flex-col gap-4 rounded-[20px] bg-white p-5 transition-colors hover:bg-giro-surface-2 focus-visible:outline-2 focus-visible:outline-giro-accent"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <span className="w-fit rounded-md border border-giro-separator px-1.5 py-0.5 text-[13px] font-bold tracking-[0.3px]">
            {vehicle.operationalPrefix}
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="truncate text-[15px] font-semibold">
              {vehicle.brand} {vehicle.model}
            </span>
            <span className="truncate text-xs text-giro-muted">
              {vehicle.type?.description ?? vehicle.type?.name} · {vehicle.plate}
            </span>
          </div>
        </div>
        <VehicleIllustration type={vehicle.type?.name} />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <VehicleActivityBadge inMaintenance={vehicle.inMaintenance} />
        <VehicleServiceBadge serviceType={vehicle.serviceType} />
      </div>

      <dl className="mt-auto grid grid-cols-3 gap-3 rounded-2xl bg-giro-surface-2 px-4 py-3">
        <div className="min-w-0">
          <dt className="text-xs text-giro-muted">KM</dt>
          <dd className="truncate text-sm font-semibold tabular-nums">{formatKm(vehicle.currentKm)}</dd>
        </div>
        <div>
          <dt className="text-xs text-giro-muted">Ano</dt>
          <dd className="text-sm font-semibold tabular-nums">{vehicle.year}</dd>
        </div>
        <div>
          <dt className="text-xs text-giro-muted">Frota</dt>
          <dd className="text-sm font-semibold">{vehicle.ownershipType === "propria" ? "Própria" : "Locada"}</dd>
        </div>
      </dl>

      {vehicle.inMaintenance && vehicle.maintenanceLocation && (
        <p className="flex items-center gap-1.5 text-xs text-giro-muted">
          <MapPin className="size-3.5" />
          {vehicle.maintenanceLocation}
        </p>
      )}
    </Link>
  );
}
