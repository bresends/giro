import { useMemo, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GiroButton } from "@/components/giro/giro-button";
import { ComboboxSelect } from "@/components/common/ComboboxSelect";
import { IconBusca, IconEditar, IconExcluir, IconFiltrar } from "@/components/giro/icons";
import { giroDialog, giroDialogDescription, giroDialogTitle } from "@/components/giro/styles";
import {
  EmptyState,
  Metric,
  MetricsPanel,
  PageContainer,
  PageHeader,
  SectionHeader,
} from "@/components/giro/page";
import { Loading } from "../components/common/Loading";
import { EditMovementModal } from "../components/guarita/EditMovementModal";
import { MovementHistoryDialog } from "../components/movements/MovementHistoryDialog";
import { errorMessage } from "@/lib/errors";
import { canDeleteMovement, driverName, type Movement as GuaritaMovement } from "../components/guarita/types";
import {
  destinationTypeLabel,
  formatKm,
  formatRg,
  formatTime,
  transitState,
  useNow,
  type TransitState,
} from "@/lib/giro";
import { cn } from "@/lib/utils";
import { DateInput } from "@/components/common/DateInput";
import { parseDateInput } from "@/lib/dateInput";

type Movement = GuaritaMovement & { registeredByDepartureName?: string | null };
type StatusFilter = "all" | "em_transito" | "concluido";

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: "Todos",
  em_transito: "Em trânsito",
  concluido: "Concluídas",
};

const TRANSIT_CHIP: Record<TransitState, { style: string; label: string }> = {
  normal: { style: "bg-giro-neutral text-giro-neutral-foreground", label: "Em trânsito" },
  warning: { style: "bg-giro-warning text-giro-warning-foreground", label: "Fora há mais de 2 h" },
  critical: { style: "bg-giro-accent text-white", label: "Fora há 24 h ou mais" },
};

function StatusChip({ movement, now }: { movement: Movement; now: number }) {
  const chip =
    movement.status === "em_transito"
      ? TRANSIT_CHIP[transitState(now - movement.departureTime)]
      : { style: "bg-giro-success-soft text-giro-success-soft-foreground", label: "Concluída" };
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap", chip.style)}>
      {chip.label}
    </span>
  );
}

/** Chegada sem deslocamento ou acima de 1.000 km costuma ser erro de digitação. */
function isAnomalousKm(movement: Movement) {
  if (movement.status !== "concluido" || !movement.arrivalKm) return false;
  const distance = movement.arrivalKm - movement.departureKm;
  return distance === 0 || distance > 1000;
}

function formatShortDate(ms: number) {
  return new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
}

function EditedChip({
  movement,
  onOpen,
}: {
  movement: Movement;
  onOpen: (target: { movementId: Id<"vehicleMovements">; title: string }) => void;
}) {
  const count = movement.editCount ?? 0;
  if (count === 0) return null;
  return (
    <button
      type="button"
      onClick={() =>
        onOpen({ movementId: movement._id, title: `Histórico de ${movement.vehicle?.operationalPrefix ?? "movimentação"}` })
      }
      className="inline-flex h-6 items-center rounded-full bg-giro-warning-soft px-2.5 text-xs font-semibold whitespace-nowrap text-giro-warning-soft-foreground outline-none hover:brightness-95 focus-visible:ring-[3px] focus-visible:ring-giro-accent/30"
    >
      {count === 1 ? "Editada 1 vez" : `Editada ${count} vezes`}
    </button>
  );
}

function RowActions({
  movement,
  now,
  onEdit,
  onDelete,
}: {
  movement: Movement;
  now: number;
  onEdit: (m: Movement) => void;
  onDelete: (m: Movement) => void;
}) {
  const prefix = movement.vehicle?.operationalPrefix ?? "";
  return (
    <div className="flex justify-end gap-1">
      <GiroButton
        variant="ghost"
        size="icon"
        className="bg-giro-surface-2 hover:bg-giro-default"
        onClick={() => onEdit(movement)}
        aria-label={`Editar movimentação ${prefix}`}
        title="Editar movimentação"
      >
        <IconEditar />
      </GiroButton>
      {canDeleteMovement(movement, now) && (
        <GiroButton
          variant="ghost"
          size="icon"
          className="bg-giro-surface-2 text-giro-accent hover:bg-giro-accent-soft"
          onClick={() => onDelete(movement)}
          aria-label={`Excluir movimentação ${prefix}`}
          title="Excluir movimentação"
        >
          <IconExcluir />
        </GiroButton>
      )}
    </div>
  );
}

export function MovementsPage() {
  const now = useNow();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState<Movement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Movement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const deleteMovement = useMutation(api.vehicleMovements.remove);
  const [historyTarget, setHistoryTarget] = useState<{ movementId?: Id<"vehicleMovements">; title: string } | null>(null);
  const vehicles = useQuery(api.vehicles.listSimple, {});

  const queryArgs: {
    startDate?: number;
    endDate?: number;
    vehicleId?: Id<"vehicles">;
    status?: "em_transito" | "concluido";
  } = {};
  const startDay = parseDateInput(startDate);
  const endDay = parseDateInput(endDate);
  if (startDay) queryArgs.startDate = new Date(startDay + "T00:00:00").getTime();
  if (endDay) queryArgs.endDate = new Date(endDay + "T23:59:59.999").getTime();
  if (vehicleFilter !== "all") queryArgs.vehicleId = vehicleFilter as Id<"vehicles">;
  if (statusFilter !== "all") queryArgs.status = statusFilter;

  const movements = useQuery(api.vehicleMovements.listFiltered, queryArgs) as Movement[] | undefined;

  const shown = useMemo(() => {
    if (!movements) return [];
    const term = search.trim().toLocaleLowerCase("pt-BR");
    if (!term) return movements;
    return movements.filter((m) =>
      [
        m.vehicle?.operationalPrefix,
        m.vehicle?.plate,
        m.personnel?.rank,
        m.personnel?.name,
        m.personnel?.rg?.toString(),
        m.destination,
        m.registeredByDepartureName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(term),
    );
  }, [movements, search]);

  if (movements === undefined || vehicles === undefined) {
    return <Loading text="Carregando movimentações..." />;
  }

  const hasServerFilters = Boolean(startDay || endDay || vehicleFilter !== "all" || statusFilter !== "all");
  const hasFilters = hasServerFilters || search.trim() !== "";

  const inTransitCount = movements.filter((m) => m.status === "em_transito").length;
  const completedCount = movements.filter((m) => m.status === "concluido").length;
  const anomalyCount = movements.filter(isAnomalousKm).length;

  function clearFilters() {
    setStartDate("");
    setEndDate("");
    setVehicleFilter("all");
    setStatusFilter("all");
    setSearch("");
  }

  function handleEdit(movement: Movement) {
    setSelectedMovement(movement);
    setEditModalOpen(true);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMovement({ id: deleteTarget._id });
      setDeleteTarget(null);
      toast.success("Movimentação excluída.");
    } catch (error) {
      toast.error(errorMessage(error, "Erro ao excluir movimentação"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Movimentações"
        description="Consulte e corrija as saídas e chegadas das viaturas."
        actions={
          <GiroButton variant="secondary" onClick={() => setHistoryTarget({ title: "Histórico de alterações" })}>
            Histórico de alterações
          </GiroButton>
        }
      />

      <section aria-labelledby="resumo-movimentacoes" className="flex flex-col gap-3.5">
        <SectionHeader
          id="resumo-movimentacoes"
          title="Resumo"
          description={hasServerFilters ? "Considerando os filtros aplicados." : "Considerando as movimentações mais recentes."}
        />
        <MetricsPanel className="xl:grid-cols-4">
          <Metric label="Movimentações" value={movements.length} sub={hasServerFilters ? "No filtro atual" : "Mais recentes"} />
          <Metric label="Em trânsito" value={inTransitCount} sub="Ainda fora do quartel" tone={inTransitCount > 0 ? "warning" : undefined} />
          <Metric label="Concluídas" value={completedCount} sub="Com chegada registrada" />
          <Metric
            label="KM suspeito"
            value={anomalyCount}
            sub={anomalyCount > 0 ? "Sem deslocamento ou acima de 1.000 km" : "Nenhuma inconsistência"}
            tone={anomalyCount > 0 ? "accent" : undefined}
          />
        </MetricsPanel>
      </section>

      <section aria-labelledby="lista-movimentacoes" className="flex flex-col gap-3.5">
        <SectionHeader id="lista-movimentacoes" title="Movimentações" count={shown.length} />

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-10 min-w-0 flex-1 basis-full items-center gap-2 rounded-xl bg-white px-3.5 focus-within:ring-[3px] focus-within:ring-giro-accent/25 sm:basis-auto lg:w-[300px] lg:flex-none">
            <IconBusca className="size-4 shrink-0 text-giro-muted" />
            <span className="sr-only">Buscar movimentações</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar viatura, motorista ou destino"
              className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-giro-muted"
            />
          </label>

          <div className="w-full sm:w-56">
            <ComboboxSelect
              aria-label="Filtrar por viatura"
              value={vehicleFilter}
              onValueChange={setVehicleFilter}
              options={[
                { value: "all", label: "Todas as viaturas" },
                ...vehicles.map((v) => ({ value: v._id, label: `${v.operationalPrefix} · ${v.plate}` })),
              ]}
              emptyMessage="Nenhuma viatura encontrada."
              className="h-10 border-0"
            />
          </div>

          <div className="w-full sm:w-48">
            <DateInput
              aria-label="Data inicial"
              calendarLabel="Escolher data inicial"
              leading="De"
              value={startDate}
              onValueChange={setStartDate}
              max={endDay || undefined}
              groupClassName="h-10 border-0"
              className="text-sm"
            />
          </div>
          <div className="w-full sm:w-48">
            <DateInput
              aria-label="Data final"
              calendarLabel="Escolher data final"
              leading="Até"
              value={endDate}
              onValueChange={setEndDate}
              min={startDay || undefined}
              groupClassName="h-10 border-0"
              className="text-sm"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <GiroButton
                variant={statusFilter === "all" ? "secondary" : "primary"}
                className="px-3.5"
                aria-label="Filtrar por situação"
              >
                <IconFiltrar />
                {statusFilter === "all" ? "Situação" : STATUS_LABELS[statusFilter]}
              </GiroButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuLabel>Situação</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((value) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {STATUS_LABELS[value]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {hasFilters && (
            <GiroButton variant="ghost" className="px-3.5" onClick={clearFilters}>
              <X />
              Limpar
            </GiroButton>
          )}
        </div>

        {shown.length === 0 ? (
          <EmptyState
            title={hasFilters ? "Nenhuma movimentação encontrada" : "Nenhuma movimentação registrada"}
            description={hasFilters ? "Ajuste a busca ou os filtros." : "As saídas registradas na guarita aparecem aqui."}
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-[20px] bg-giro-surface-2 p-1 lg:block">
              <table className="w-full min-w-[1100px] border-separate border-spacing-0 text-sm [&_tbody_tr:first-child_td:first-child]:rounded-tl-2xl [&_tbody_tr:first-child_td:last-child]:rounded-tr-2xl [&_tbody_tr:last-child_td]:border-b-0 [&_tbody_tr:last-child_td:first-child]:rounded-bl-2xl [&_tbody_tr:last-child_td:last-child]:rounded-br-2xl">
                <caption className="sr-only">Movimentações das viaturas</caption>
                <thead>
                  <tr className="h-9 text-left text-xs font-medium text-giro-muted">
                    <th scope="col" className="px-4 font-medium">Saída</th>
                    <th scope="col" className="px-4 font-medium">Viatura</th>
                    <th scope="col" className="px-4 font-medium">Motorista</th>
                    <th scope="col" className="px-4 font-medium">Destino</th>
                    <th scope="col" className="px-4 text-right font-medium">KM saída</th>
                    <th scope="col" className="px-4 text-right font-medium">KM chegada</th>
                    <th scope="col" className="px-4 text-right font-medium">Distância</th>
                    <th scope="col" className="px-4 font-medium">Registrado por</th>
                    <th scope="col" className="px-4 font-medium">Situação</th>
                    <th scope="col" className="px-4"><span className="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((m) => {
                    const distance = m.arrivalKm ? m.arrivalKm - m.departureKm : null;
                    const anomalous = isAnomalousKm(m);
                    const cell = cn(
                      "border-b border-giro-separator px-4 py-3 align-middle",
                      anomalous ? "bg-giro-accent-soft" : "bg-white",
                    );
                    const kmTone = anomalous && "font-semibold text-giro-accent-soft-foreground";
                    return (
                      <tr key={m._id}>
                        <td className={cell}>
                          <span className="block font-medium tabular-nums">{formatTime(m.departureTime)}</span>
                          <span className="block text-xs text-giro-muted tabular-nums">{formatShortDate(m.departureTime)}</span>
                        </td>
                        <td className={cell}>
                          <span className="block font-semibold">{m.vehicle?.operationalPrefix ?? "—"}</span>
                          <span className="block text-xs text-giro-muted">{m.vehicle?.plate}</span>
                        </td>
                        <td className={cn(cell, "max-w-56")}>
                          <span className="block truncate font-medium">{driverName(m)}</span>
                          <span className="block text-xs text-giro-muted tabular-nums">{formatRg(m.personnel?.rg)}</span>
                        </td>
                        <td className={cn(cell, "max-w-64")}>
                          <span className="block truncate" title={m.destination}>{m.destination}</span>
                          <span className="block text-xs text-giro-muted">{destinationTypeLabel(m.destinationType)}</span>
                        </td>
                        <td className={cn(cell, "text-right tabular-nums", kmTone)}>{formatKm(m.departureKm)}</td>
                        <td className={cn(cell, "text-right tabular-nums", m.arrivalKm ? kmTone : "text-giro-muted")}>
                          {m.arrivalKm ? formatKm(m.arrivalKm) : "—"}
                        </td>
                        <td className={cn(cell, "text-right tabular-nums", distance === null ? "text-giro-muted" : anomalous ? kmTone : "font-medium")}>
                          {distance === null ? "—" : formatKm(distance, true)}
                        </td>
                        <td className={cn(cell, "max-w-48")}>
                          <span className={cn("block truncate", !m.registeredByDepartureName && "text-giro-muted")}>
                            {m.registeredByDepartureName ?? "—"}
                          </span>
                        </td>
                        <td className={cell}>
                          <div className="flex flex-col items-start gap-1">
                            <StatusChip movement={m} now={now} />
                            <EditedChip movement={m} onOpen={setHistoryTarget} />
                          </div>
                        </td>
                        <td className={cell}>
                          <RowActions movement={m} now={now} onEdit={handleEdit} onDelete={setDeleteTarget} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="flex flex-col gap-2 lg:hidden">
              {shown.map((m) => {
                const distance = m.arrivalKm ? m.arrivalKm - m.departureKm : null;
                const anomalous = isAnomalousKm(m);
                return (
                  <li key={m._id} className={cn("flex flex-col gap-3 rounded-2xl p-4", anomalous ? "bg-giro-accent-soft" : "bg-white")}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-[15px] font-semibold">{m.vehicle?.operationalPrefix ?? "—"}</span>
                        <span className="truncate text-[13px]">{driverName(m)}</span>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-0.5">
                        <span className="text-sm font-medium tabular-nums">{formatTime(m.departureTime)}</span>
                        <span className="text-xs text-giro-muted tabular-nums">{formatShortDate(m.departureTime)}</span>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm">{m.destination}</p>
                      <p className="text-xs text-giro-muted">
                        {[destinationTypeLabel(m.destinationType), m.registeredByDepartureName && `Registrado por ${m.registeredByDepartureName}`]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-giro-separator pt-3">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-giro-muted tabular-nums">
                        <span className={cn(anomalous && "font-semibold text-giro-accent-soft-foreground")}>
                          KM {formatKm(m.departureKm)} → {m.arrivalKm ? formatKm(m.arrivalKm) : "—"}
                          {distance !== null && ` · ${formatKm(distance, true)}`}
                        </span>
                        <StatusChip movement={m} now={now} />
                        <EditedChip movement={m} onOpen={setHistoryTarget} />
                      </div>
                      <RowActions movement={m} now={now} onEdit={handleEdit} onDelete={setDeleteTarget} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <p className="px-1 text-[13px] text-giro-muted" aria-live="polite">
          {hasServerFilters
            ? `${movements.length} ${movements.length === 1 ? "movimentação encontrada" : "movimentações encontradas"}`
            : "Mostrando as movimentações mais recentes. Use os filtros para consultar períodos anteriores."}
        </p>
      </section>

      <EditMovementModal open={editModalOpen} onOpenChange={setEditModalOpen} movement={selectedMovement} />

      <MovementHistoryDialog
        open={historyTarget !== null}
        onOpenChange={(open) => !open && setHistoryTarget(null)}
        movementId={historyTarget?.movementId}
        title={historyTarget?.title ?? ""}
      />

      <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className={`${giroDialog} sm:max-w-md`}>
          <DialogHeader>
            <DialogTitle className={giroDialogTitle}>Excluir movimentação?</DialogTitle>
            <DialogDescription className={giroDialogDescription}>
              {deleteTarget?.vehicle?.operationalPrefix
                ? `A saída de ${deleteTarget.vehicle.operationalPrefix} será excluída. `
                : ""}
              A exclusão fica registrada no histórico de alterações.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <GiroButton variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </GiroButton>
            <GiroButton variant="danger" onClick={() => void handleConfirmDelete()} disabled={deleting}>
              {deleting ? "Excluindo..." : "Excluir"}
            </GiroButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
