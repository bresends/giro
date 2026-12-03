import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { Shield } from "@gravity-ui/icons";
import { Plus } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { VehicleList } from "../components/vehicles/VehicleList";
import { AlertsSection } from "../components/alerts/AlertsSection";
import { Loading } from "../components/common/Loading";
import { Button } from "@/components/ui/button";
import { Metric, MetricsPanel, PageContainer, PageHeader, SectionHeader } from "@/components/giro/page";

export function DashboardPage() {
  const stats = useQuery(api.vehicles.getStats);
  const allVehicles = useQuery(api.vehicles.list, {});
  const alerts = useQuery(api.alerts.getMaintenanceAlerts);
  const alertsSummary = useQuery(api.alerts.getAlertsSummary);

  if (stats === undefined || allVehicles === undefined || alerts === undefined || alertsSummary === undefined) {
    return <Loading text="Carregando visão geral..." />;
  }

  return (
    <PageContainer>
      <PageHeader
        title="Visão geral"
        description={`Frota do 8º Batalhão · ${stats.total} ${stats.total === 1 ? "viatura" : "viaturas"}`}
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link to="/guarita"><Shield className="size-4" />Abrir guarita</Link>
            </Button>
            <Button size="lg" asChild>
              <Link to="/vehicles/new"><Plus />Nova viatura</Link>
            </Button>
          </>
        }
      />

      <section aria-labelledby="frota-titulo" className="flex flex-col gap-3.5">
        <SectionHeader id="frota-titulo" title="Situação da frota" />
        <MetricsPanel>
          <Metric label="Viaturas" value={stats.total} sub={`${stats.backup} em backup`} />
          <Metric label="Ativas" value={stats.active} sub={`${stats.activePercentage}% da frota`} />
          <Metric label="Operacionais" value={stats.operational} sub="Prontas para o serviço" />
          <Metric
            label="Em manutenção"
            value={stats.inMaintenance}
            sub={`${stats.inMaintenancePercentage}% da frota`}
            tone={stats.inMaintenance > 0 ? "warning" : undefined}
          />
          <Metric
            label="Alertas"
            value={alertsSummary.total}
            sub={
              alertsSummary.total === 0
                ? "Tudo em ordem"
                : alertsSummary.critical > 0
                  ? `${alertsSummary.critical} ${alertsSummary.critical === 1 ? "crítico" : "críticos"}`
                  : "Nenhum crítico"
            }
            tone={alertsSummary.critical > 0 ? "accent" : undefined}
          />
        </MetricsPanel>
      </section>

      {alertsSummary.hasAlerts && (
        <section aria-labelledby="alertas-titulo" className="flex flex-col gap-3.5">
          <SectionHeader id="alertas-titulo" title="Atenção agora" count={alerts.length} description="Manutenções vencidas, próximas ou longas demais." />
          <AlertsSection alerts={alerts} />
        </section>
      )}

      <section aria-labelledby="viaturas-titulo" className="flex flex-col gap-3.5">
        <SectionHeader
          id="viaturas-titulo"
          title="Viaturas"
          count={allVehicles.length}
          actions={<Button variant="link" size="sm" asChild><Link to="/vehicles">Ver todas</Link></Button>}
        />
        <VehicleList vehicles={allVehicles as any} />
      </section>
    </PageContainer>
  );
}
