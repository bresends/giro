import { useState } from "react";
import { useMutation } from "convex/react";
import { Link } from "react-router-dom";
import { ChevronDown, Eye } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { IconEditar, IconExcluir } from "@/components/giro/icons";
import { formatKm } from "@/lib/giro";
import { cn } from "@/lib/utils";
import { MaintenanceStatusBadge } from "./MaintenanceStatusBadge";
import { MaintenanceTypeBadge } from "./MaintenanceTypeBadge";
import { DeleteMaintenanceDialog } from "./DeleteMaintenanceDialog";
import {
  MAINTENANCE_STATUS_LABELS,
  MAINTENANCE_STATUS_ORDER,
  formatShortDate,
  type MaintenanceStatus,
  type MaintenanceType,
} from "./maintenanceLabels";

export interface MaintenanceRow {
  _id: Id<"maintenanceRecords">;
  type: MaintenanceType;
  status: MaintenanceStatus;
  seiProcessNumber?: string;
  sentDate?: number;
  returnDate?: number;
  location?: string;
  kmAtMaintenance: number;
  description: string;
  vehicle: {
    _id: Id<"vehicles">;
    operationalPrefix: string;
    plate: string;
    brand: string;
    model: string;
    type?: {
      name: string;
      description: string;
    };
  };
}

const COLUMNS =
  "grid items-center gap-4 px-4 grid-cols-[110px_96px_150px_minmax(0,1fr)_120px_minmax(0,140px)_84px_112px]";

function StatusMenu({
  maintenance,
  onChange,
}: {
  maintenance: MaintenanceRow;
  onChange: (status: MaintenanceStatus) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Alterar status, atual: ${MAINTENANCE_STATUS_LABELS[maintenance.status]}`}
        className="group inline-flex w-fit items-center gap-0.5 rounded-full focus-visible:outline-2 focus-visible:outline-giro-accent"
      >
        <MaintenanceStatusBadge status={maintenance.status} className="pr-1.5" />
        <ChevronDown className="size-3.5 text-giro-muted group-hover:text-giro-fg" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48">
        {MAINTENANCE_STATUS_ORDER.map((status) => (
          <DropdownMenuItem
            key={status}
            disabled={status === maintenance.status}
            onSelect={() => onChange(status)}
          >
            {MAINTENANCE_STATUS_LABELS[status]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RowActions({ maintenance, onDelete }: { maintenance: MaintenanceRow; onDelete: () => void }) {
  const prefix = maintenance.vehicle.operationalPrefix;
  return (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon-sm" className="bg-giro-surface-2 hover:bg-giro-default" asChild>
        <Link to={`/maintenance/${maintenance._id}`} aria-label={`Ver manutenção de ${prefix}`} title="Ver detalhes">
          <Eye />
        </Link>
      </Button>
      <Button variant="ghost" size="icon-sm" className="bg-giro-surface-2 hover:bg-giro-default" asChild>
        <Link to={`/maintenance/${maintenance._id}/edit`} aria-label={`Editar manutenção de ${prefix}`} title="Editar">
          <IconEditar />
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="bg-giro-surface-2 text-giro-accent hover:bg-giro-accent-soft"
        onClick={onDelete}
        aria-label={`Excluir manutenção de ${prefix}`}
        title="Excluir"
      >
        <IconExcluir />
      </Button>
    </div>
  );
}

function Dates({ maintenance }: { maintenance: MaintenanceRow }) {
  if (!maintenance.sentDate && !maintenance.returnDate) {
    return <span className="text-sm text-giro-muted">—</span>;
  }
  return (
    <div className="flex flex-col gap-0.5 text-xs tabular-nums">
      {maintenance.sentDate && <span>Envio {formatShortDate(maintenance.sentDate)}</span>}
      {maintenance.returnDate && <span className="text-giro-muted">Retorno {formatShortDate(maintenance.returnDate)}</span>}
    </div>
  );
}

export function MaintenanceTable({ maintenances }: { maintenances: MaintenanceRow[] }) {
  const updateStatus = useMutation(api.maintenanceRecords.updateStatus);
  const deleteMaintenance = useMutation(api.maintenanceRecords.remove);
  const [deleteTarget, setDeleteTarget] = useState<MaintenanceRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleStatusChange = async (id: Id<"maintenanceRecords">, status: MaintenanceStatus) => {
    try {
      await updateStatus({ id, status });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao atualizar status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMaintenance({ id: deleteTarget._id });
      setDeleteTarget(null);
      toast.success("Manutenção excluída.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir manutenção");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div role="table" aria-label="Manutenções" className="hidden rounded-[20px] bg-giro-surface-2 p-1 lg:block">
        <div role="rowgroup">
          <div role="row" className={cn(COLUMNS, "h-9 text-xs font-medium text-giro-muted")}>
            <span role="columnheader">Viatura</span>
            <span role="columnheader">Tipo</span>
            <span role="columnheader">Status</span>
            <span role="columnheader">Descrição</span>
            <span role="columnheader">Datas</span>
            <span role="columnheader">Oficina</span>
            <span role="columnheader" className="text-right">KM</span>
            <span role="columnheader" className="sr-only">Ações</span>
          </div>
        </div>
        <div role="rowgroup" className="overflow-hidden rounded-2xl bg-white">
          {maintenances.map((m) => (
            <div role="row" key={m._id} className={cn(COLUMNS, "border-b border-giro-separator py-3 last:border-b-0")}>
              <div role="cell" className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-semibold">{m.vehicle.operationalPrefix}</span>
                <span className="truncate text-xs text-giro-muted">{m.vehicle.plate}</span>
              </div>
              <div role="cell"><MaintenanceTypeBadge type={m.type} /></div>
              <div role="cell"><StatusMenu maintenance={m} onChange={(s) => void handleStatusChange(m._id, s)} /></div>
              <div role="cell" className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm" title={m.description}>{m.description}</span>
                {m.seiProcessNumber && <span className="truncate text-xs text-giro-muted tabular-nums">SEI {m.seiProcessNumber}</span>}
              </div>
              <div role="cell"><Dates maintenance={m} /></div>
              <div role="cell" className="truncate text-sm text-giro-muted" title={m.location}>{m.location || "—"}</div>
              <div role="cell" className="text-right text-sm tabular-nums">{formatKm(m.kmAtMaintenance)}</div>
              <div role="cell"><RowActions maintenance={m} onDelete={() => setDeleteTarget(m)} /></div>
            </div>
          ))}
        </div>
      </div>

      <ul aria-label="Manutenções" className="flex flex-col gap-3 lg:hidden">
        {maintenances.map((m) => (
          <li key={m._id} className="flex flex-col gap-3 rounded-[20px] bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{m.vehicle.operationalPrefix}</span>
                <span className="truncate text-xs text-giro-muted">{m.vehicle.brand} {m.vehicle.model} · {m.vehicle.plate}</span>
              </div>
              <RowActions maintenance={m} onDelete={() => setDeleteTarget(m)} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusMenu maintenance={m} onChange={(s) => void handleStatusChange(m._id, s)} />
              <MaintenanceTypeBadge type={m.type} />
            </div>
            <p className="text-sm">{m.description}</p>
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-giro-surface-2 px-4 py-3">
              <div>
                <dt className="text-xs text-giro-muted">KM</dt>
                <dd className="text-sm font-semibold tabular-nums">{formatKm(m.kmAtMaintenance)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-giro-muted">Oficina</dt>
                <dd className="truncate text-sm font-semibold">{m.location || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-giro-muted">Envio</dt>
                <dd className="text-sm font-semibold tabular-nums">{m.sentDate ? formatShortDate(m.sentDate) : "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-giro-muted">Retorno</dt>
                <dd className="text-sm font-semibold tabular-nums">{m.returnDate ? formatShortDate(m.returnDate) : "—"}</dd>
              </div>
              {m.seiProcessNumber && (
                <div className="col-span-2 min-w-0">
                  <dt className="text-xs text-giro-muted">Processo SEI</dt>
                  <dd className="truncate text-sm font-semibold tabular-nums">{m.seiProcessNumber}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>

      <DeleteMaintenanceDialog
        open={deleteTarget !== null}
        vehiclePrefix={deleteTarget?.vehicle.operationalPrefix}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}
