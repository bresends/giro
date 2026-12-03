import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { giroDialog, giroDialogDescription, giroDialogTitle } from "@/components/giro/styles";
import { destinationTypeLabel, formatKm } from "@/lib/giro";
import { cn } from "@/lib/utils";

const FIELD_LABELS: Record<string, string> = {
  vehicleId: "Viatura",
  personnelId: "Motorista",
  destination: "Destino",
  destinationType: "Tipo de destino",
  departureKm: "KM saída",
  departureTime: "Saída",
  arrivalKm: "KM chegada",
  arrivalTime: "Chegada",
  notes: "Observações",
};

function formatDateTime(ms: number) {
  return new Date(ms).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatValue(field: string, value: string | number | undefined) {
  if (value === undefined || value === "") return "—";
  if (typeof value === "number") {
    if (field === "departureTime" || field === "arrivalTime") return formatDateTime(value);
    if (field === "departureKm" || field === "arrivalKm") return formatKm(value);
    return String(value);
  }
  if (field === "destinationType") return destinationTypeLabel(value);
  return value;
}

export function MovementHistoryDialog({
  open,
  onOpenChange,
  movementId,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  movementId?: Id<"vehicleMovements">;
  title: string;
}) {
  const entries = useQuery(api.movementHistory.list, open ? { movementId } : "skip");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(giroDialog, "sm:max-w-2xl")}>
        <DialogHeader>
          <DialogTitle className={giroDialogTitle}>{title}</DialogTitle>
          <DialogDescription className={giroDialogDescription}>
            Toda edição e exclusão de saída ou chegada fica registrada com o autor, o horário e os valores anteriores.
          </DialogDescription>
        </DialogHeader>

        {entries === undefined ? (
          <p className="text-sm text-giro-muted">Carregando histórico...</p>
        ) : entries.length === 0 ? (
          <p className="rounded-2xl bg-giro-surface-2 p-4 text-sm text-giro-muted">Nenhuma alteração registrada.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {entries.map((entry) => {
              const isDeletion = entry.action === "exclusao";
              return (
                <li key={entry._id} className="flex flex-col gap-3 rounded-2xl bg-giro-surface-2 p-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span
                      className={cn(
                        "inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold",
                        isDeletion ? "bg-giro-accent text-white" : "bg-giro-warning text-giro-warning-foreground",
                      )}
                    >
                      {isDeletion ? "Exclusão" : "Edição"}
                    </span>
                    {!movementId && <span className="text-sm font-semibold">{entry.vehicleLabel}</span>}
                    <span className="text-sm text-giro-muted tabular-nums">{formatDateTime(entry.at)}</span>
                  </div>
                  <p className="text-[13px]">
                    Por <span className="font-semibold">{entry.userName ?? entry.userEmail ?? "usuário desconhecido"}</span>
                    {entry.userName && entry.userEmail && <span className="text-giro-muted"> · {entry.userEmail}</span>}
                  </p>
                  <div className="overflow-x-auto rounded-xl bg-white">
                    <table className="w-full text-[13px]">
                      <thead>
                        <tr className="text-left text-xs text-giro-muted">
                          <th scope="col" className="px-3 py-2 font-medium">Campo</th>
                          <th scope="col" className="px-3 py-2 font-medium">{isDeletion ? "Valor excluído" : "Antes"}</th>
                          {!isDeletion && <th scope="col" className="px-3 py-2 font-medium">Depois</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {entry.changes.map((change) => (
                          <tr key={change.field} className="border-t border-giro-separator align-top">
                            <th scope="row" className="px-3 py-2 text-left font-medium whitespace-nowrap">
                              {FIELD_LABELS[change.field] ?? change.field}
                            </th>
                            <td className={cn("px-3 py-2 tabular-nums", !isDeletion && "text-giro-muted line-through")}>
                              {formatValue(change.field, change.before)}
                            </td>
                            {!isDeletion && (
                              <td className="px-3 py-2 font-medium tabular-nums">{formatValue(change.field, change.after)}</td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
}
