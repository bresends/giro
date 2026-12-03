import { useState } from "react";
import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { VehicleList } from "../components/vehicles/VehicleList";
import { Loading } from "../components/common/Loading";
import { Metric, MetricsPanel, PageContainer, PageHeader, SectionHeader } from "@/components/giro/page";

type MaintenanceFilter = "all" | "active" | "maintenance";
type ServiceFilter = "all" | "operational" | "backup";

function FilterGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1 rounded-full bg-white p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={active ? "secondary" : "ghost"}
            aria-pressed={active}
            className={active ? "font-semibold" : "text-giro-muted"}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

export function VehiclesPage() {
  const [maintenanceFilter, setMaintenanceFilter] = useState<MaintenanceFilter>("all");
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("all");

  const vehicles = useQuery(
    api.vehicles.list,
    maintenanceFilter === "all" && serviceFilter === "all"
      ? {}
      : maintenanceFilter === "active"
      ? { inMaintenance: false, ...(serviceFilter !== "all" ? { serviceType: serviceFilter } : {}) }
      : maintenanceFilter === "maintenance"
      ? { inMaintenance: true, ...(serviceFilter !== "all" ? { serviceType: serviceFilter } : {}) }
      : serviceFilter !== "all"
      ? { serviceType: serviceFilter }
      : {}
  );

  const stats = useQuery(api.vehicles.getStats);

  if (vehicles === undefined || stats === undefined) {
    return <Loading text="Carregando viaturas..." />;
  }

  const hasFilters = maintenanceFilter !== "all" || serviceFilter !== "all";

  return (
    <PageContainer>
      <PageHeader
        title="Viaturas"
        description="Cadastro e situação de todas as viaturas da frota."
        actions={
          <Button size="lg" asChild>
            <Link to="/vehicles/new">
              <Plus />
              Nova viatura
            </Link>
          </Button>
        }
      />

      <MetricsPanel className="xl:grid-cols-4">
        <Metric label="Total" value={stats.total} sub="Viaturas cadastradas" />
        <Metric label="Ativas" value={stats.active} sub={`${stats.activePercentage}% da frota`} tone="success" />
        <Metric
          label="Em manutenção"
          value={stats.inMaintenance}
          sub={`${stats.inMaintenancePercentage}% da frota`}
          tone={stats.inMaintenance > 0 ? "warning" : undefined}
        />
        <Metric label="Operacionais" value={stats.operational} sub={`${stats.backup} em backup`} />
      </MetricsPanel>

      <section aria-labelledby="lista-viaturas-titulo" className="flex flex-col gap-3.5">
        <SectionHeader
          id="lista-viaturas-titulo"
          title={hasFilters ? "Viaturas filtradas" : "Todas as viaturas"}
          count={vehicles.length}
          actions={
            <>
              <FilterGroup
                label="Status"
                value={maintenanceFilter}
                onChange={setMaintenanceFilter}
                options={[
                  { value: "all", label: "Todas" },
                  { value: "active", label: "Ativas" },
                  { value: "maintenance", label: "Em manutenção" },
                ]}
              />
              <FilterGroup
                label="Serviço"
                value={serviceFilter}
                onChange={setServiceFilter}
                options={[
                  { value: "all", label: "Todos os usos" },
                  { value: "operational", label: "Operacional" },
                  { value: "backup", label: "Backup" },
                ]}
              />
              {hasFilters && (
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => {
                    setMaintenanceFilter("all");
                    setServiceFilter("all");
                  }}
                >
                  Limpar filtros
                </Button>
              )}
            </>
          }
        />
        <VehicleList vehicles={vehicles as any} />
      </section>
    </PageContainer>
  );
}
