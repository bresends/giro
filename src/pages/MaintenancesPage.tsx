import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { Plus } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { ComboboxSelect } from "@/components/common/ComboboxSelect";
import { MaintenanceTable } from "../components/maintenance/MaintenanceTable";
import { Loading } from "../components/common/Loading";
import { EmptyState, Metric, MetricsPanel, PageContainer, PageHeader, SectionHeader } from "@/components/giro/page";
import {
  MAINTENANCE_STATUS_LABELS,
  MAINTENANCE_STATUS_ORDER,
  MAINTENANCE_TYPE_LABELS,
  type MaintenanceStatus,
  type MaintenanceType,
} from "../components/maintenance/maintenanceLabels";

const LIST_TITLES: Record<MaintenanceStatus | "all", string> = {
  all: "Todas as manutenções",
  awaiting_ceman: "Aguardando CEMAN",
  in_progress: "Em andamento",
  completed: "Concluídas",
  cancelled: "Canceladas",
};

export function MaintenancesPage() {
  const [statusFilter, setStatusFilter] = useState<MaintenanceStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<MaintenanceType | "all">("all");

  const allMaintenances = useQuery(api.maintenanceRecords.list, {});

  if (allMaintenances === undefined) {
    return <Loading text="Carregando manutenções..." />;
  }

  const filteredMaintenances = allMaintenances.filter((m) => {
    if (statusFilter !== "all" && m.status !== statusFilter) return false;
    if (typeFilter !== "all" && m.type !== typeFilter) return false;
    return true;
  });

  const countBy = (status: MaintenanceStatus) => allMaintenances.filter((m) => m.status === status).length;
  const hasFilters = statusFilter !== "all" || typeFilter !== "all";

  return (
    <PageContainer>
      <PageHeader
        title="Manutenções"
        description="Histórico de manutenções da frota, do envio à CEMAN ao retorno."
        actions={
          <Button size="lg" asChild>
            <Link to="/maintenance/new"><Plus />Nova manutenção</Link>
          </Button>
        }
      />

      <section aria-labelledby="manutencoes-resumo" className="flex flex-col gap-3.5">
        <SectionHeader id="manutencoes-resumo" title="Resumo" />
        <MetricsPanel className="xl:grid-cols-4">
          <Metric label="Registros" value={allMaintenances.length} sub="Desde o início" />
          <Metric label="Aguardando CEMAN" value={countBy("awaiting_ceman")} sub="Ainda não enviadas" />
          <Metric
            label="Em andamento"
            value={countBy("in_progress")}
            sub="Viaturas na oficina"
            tone={countBy("in_progress") > 0 ? "warning" : undefined}
          />
          <Metric label="Concluídas" value={countBy("completed")} sub="Retornaram à frota" />
        </MetricsPanel>
      </section>

      <section aria-labelledby="manutencoes-lista" className="flex flex-col gap-3.5">
        <SectionHeader
          id="manutencoes-lista"
          title={LIST_TITLES[statusFilter]}
          count={filteredMaintenances.length}
          actions={
            <div className="grid w-full grid-cols-2 gap-2 md:w-[400px]">
              <ComboboxSelect
                aria-label="Filtrar por status"
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}
                className="h-10"
                options={[
                  { value: "all", label: "Todos os status" },
                  ...MAINTENANCE_STATUS_ORDER.map((s) => ({ value: s, label: MAINTENANCE_STATUS_LABELS[s] })),
                ]}
              />
              <ComboboxSelect
                aria-label="Filtrar por tipo"
                value={typeFilter}
                onValueChange={(value) => setTypeFilter(value as typeof typeFilter)}
                className="h-10"
                options={[
                  { value: "all", label: "Todos os tipos" },
                  { value: "preventive", label: MAINTENANCE_TYPE_LABELS.preventive },
                  { value: "corrective", label: MAINTENANCE_TYPE_LABELS.corrective },
                ]}
              />
            </div>
          }
        />
        {filteredMaintenances.length === 0 ? (
          <EmptyState
            title={hasFilters ? "Nenhuma manutenção encontrada" : "Nenhuma manutenção registrada"}
            description={hasFilters ? "Ajuste os filtros de status e tipo." : "Registre manutenções para acompanhar o histórico da frota."}
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={() => { setStatusFilter("all"); setTypeFilter("all"); }}>
                  Limpar filtros
                </Button>
              ) : (
                <Button asChild><Link to="/maintenance/new"><Plus />Nova manutenção</Link></Button>
              )
            }
          />
        ) : (
          <MaintenanceTable maintenances={filteredMaintenances} />
        )}
      </section>
    </PageContainer>
  );
}
