export type MaintenanceStatus = "awaiting_ceman" | "in_progress" | "completed" | "cancelled";
export type MaintenanceType = "preventive" | "corrective";

export const MAINTENANCE_STATUS_LABELS: Record<MaintenanceStatus, string> = {
  awaiting_ceman: "Aguardando CEMAN",
  in_progress: "Em andamento",
  completed: "Concluída",
  cancelled: "Cancelada",
};

export const MAINTENANCE_TYPE_LABELS: Record<MaintenanceType, string> = {
  preventive: "Preventiva",
  corrective: "Corretiva",
};

export const MAINTENANCE_STATUS_ORDER = Object.keys(MAINTENANCE_STATUS_LABELS) as MaintenanceStatus[];

const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });
const longDateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" });
const dateTimeFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export const formatShortDate = (ms: number) => dateFormat.format(new Date(ms));
export const formatLongDateOnly = (ms: number) => longDateFormat.format(new Date(ms));
export const formatDateTime = (ms: number) => dateTimeFormat.format(new Date(ms));
