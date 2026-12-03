import { useMutation, useQuery } from "convex/react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { VehicleIllustration } from "@/components/giro/VehicleIllustration";
import { EmptyState, PageContainer, PageHeader, SectionHeader } from "@/components/giro/page";
import { formatKm } from "@/lib/giro";
import { cn } from "@/lib/utils";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Loading } from "../components/common/Loading";
import { VehicleActivityBadge } from "../components/vehicles/VehicleActivityBadge";
import { VehicleServiceBadge } from "../components/vehicles/VehicleServiceBadge";
import { IssueCard } from "../components/issues/IssueCard";

function InfoItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-giro-muted">{label}</dt>
      <dd className="truncate text-[15px] font-medium">{children}</dd>
    </div>
  );
}

function maintenanceTone(kmUntil: number | null | undefined) {
  if (kmUntil === null || kmUntil === undefined) return "bg-giro-surface-2 text-giro-fg";
  if (kmUntil < 0) return "bg-giro-accent-soft text-giro-accent-soft-foreground";
  if (kmUntil <= 1000) return "bg-giro-warning-soft text-giro-warning-soft-foreground";
  return "bg-giro-success-soft text-giro-success-soft-foreground";
}

export function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const vehicle = useQuery(
    api.vehicles.get,
    id ? { id: id as Id<"vehicles"> } : "skip",
  );

  const issues = useQuery(
    api.vehicleIssues.list,
    id ? { vehicleId: id as Id<"vehicles">, status: "open" } : "skip",
  );

  const deleteVehicle = useMutation(api.vehicles.remove);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteVehicle({ id: id as Id<"vehicles"> });
      toast.success("Viatura excluída.");
      void navigate("/vehicles");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir viatura");
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  if (!id) {
    return (
      <PageContainer>
        <EmptyState title="ID da viatura não fornecido" />
      </PageContainer>
    );
  }

  if (vehicle === undefined) {
    return <Loading text="Carregando detalhes da viatura..." />;
  }

  if (vehicle === null) {
    return (
      <PageContainer>
        <EmptyState
          title="Viatura não encontrada"
          description="Ela pode ter sido excluída."
          action={<Button onClick={() => void navigate("/vehicles")}>Voltar para a lista</Button>}
        />
      </PageContainer>
    );
  }

  const kmUntil = vehicle.kmUntilMaintenance;
  const updatedAt = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(vehicle.updatedAt));

  return (
    <PageContainer>
      <PageHeader
        back={{ to: "/vehicles", label: "Viaturas" }}
        title={vehicle.operationalPrefix}
        meta={
          <div className="flex flex-wrap gap-1.5">
            <VehicleActivityBadge inMaintenance={vehicle.inMaintenance} />
            <VehicleServiceBadge serviceType={vehicle.serviceType} />
          </div>
        }
        description={`${vehicle.type?.description ?? vehicle.type?.name ?? "Viatura"} · ${vehicle.plate}`}
        actions={
          <>
            <Button variant="secondary" className="text-giro-accent hover:bg-giro-accent-soft" onClick={() => setConfirmingDelete(true)}>
              <Trash2 />
              Excluir
            </Button>
            <Button size="lg" asChild>
              <Link to={`/vehicles/${id}/edit`}>
                <Pencil />
                Editar
              </Link>
            </Button>
          </>
        }
      />

      <section aria-label="Resumo da viatura" className="flex flex-col gap-6 rounded-3xl bg-white px-6 py-5 md:flex-row md:items-center md:gap-10">
        <VehicleIllustration type={vehicle.type?.name} placement="hero" className="mx-auto md:mx-0" />
        <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4 md:gap-10">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-giro-muted">KM atual</dt>
            <dd className="text-[26px] font-bold tracking-[-0.5px] tabular-nums">{formatKm(vehicle.currentKm)}</dd>
            <dd className="text-xs text-giro-muted">Atualizado em {updatedAt}</dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-giro-muted">Próxima revisão</dt>
            <dd className="text-[26px] font-bold tracking-[-0.5px] tabular-nums">
              {vehicle.nextMaintenanceKm ? formatKm(vehicle.nextMaintenanceKm) : "—"}
            </dd>
            <dd className="text-xs text-giro-muted">
              {kmUntil === null || kmUntil === undefined
                ? "Não programada"
                : kmUntil < 0
                ? `${Math.abs(kmUntil).toLocaleString("pt-BR")} km atrasada`
                : `Faltam ${kmUntil.toLocaleString("pt-BR")} km`}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-giro-muted">Ano</dt>
            <dd className="text-[26px] font-bold tracking-[-0.5px] tabular-nums">{vehicle.year}</dd>
            <dd className="text-xs text-giro-muted">{vehicle.brand}</dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-giro-muted">Problemas abertos</dt>
            <dd className={cn("text-[26px] font-bold tracking-[-0.5px] tabular-nums", issues && issues.length > 0 && "text-giro-accent")}>
              {issues === undefined ? "—" : issues.length}
            </dd>
            <dd className="text-xs text-giro-muted">{issues && issues.length > 0 ? "Precisam de atenção" : "Nenhum pendente"}</dd>
          </div>
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <section aria-labelledby="dados-titulo" className="flex flex-col gap-3.5">
          <SectionHeader id="dados-titulo" title="Dados da viatura" />
          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 rounded-[20px] bg-white p-5 sm:grid-cols-2 sm:p-6">
            <InfoItem label="Prefixo operacional">{vehicle.operationalPrefix}</InfoItem>
            <InfoItem label="Placa">{vehicle.plate}</InfoItem>
            <InfoItem label="Tipo">
              {vehicle.type?.name} - {vehicle.type?.description}
            </InfoItem>
            <InfoItem label="Marca e modelo">
              {vehicle.brand} {vehicle.model}
            </InfoItem>
            <InfoItem label="Propriedade">{vehicle.ownershipType === "propria" ? "Própria" : "Locada"}</InfoItem>
            <InfoItem label="Uso atual">{vehicle.serviceType === "operational" ? "Serviço operacional" : "Backup"}</InfoItem>
            <InfoItem label="Chassi">{vehicle.chassisNumber}</InfoItem>
            <InfoItem label="Renavam">{vehicle.renavam}</InfoItem>
            {vehicle.inMaintenance && vehicle.maintenanceLocation && (
              <InfoItem label="Local da manutenção">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4 text-giro-muted" />
                  {vehicle.maintenanceLocation}
                </span>
              </InfoItem>
            )}
          </dl>
        </section>

        <section aria-labelledby="preventiva-titulo" className="flex flex-col gap-3.5">
          <SectionHeader id="preventiva-titulo" title="Manutenção preventiva" />
          {vehicle.nextMaintenanceKm ? (
            <div className="flex flex-col gap-4 rounded-[20px] bg-white p-5 sm:p-6">
              <div className={cn("flex flex-col gap-1 rounded-2xl px-4 py-3", maintenanceTone(kmUntil))}>
                <span className="text-xs font-medium">Próxima revisão</span>
                <span className="text-[22px] font-bold tabular-nums">{formatKm(vehicle.nextMaintenanceKm, true)}</span>
                {kmUntil !== null && kmUntil !== undefined && (
                  <span className="text-[13px] font-medium">
                    {kmUntil < 0
                      ? `${Math.abs(kmUntil).toLocaleString("pt-BR")} km atrasado`
                      : `Faltam ${kmUntil.toLocaleString("pt-BR")} km`}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-giro-surface-2 px-4 py-3">
                <span className="text-[13px] text-giro-muted">KM atual</span>
                <span className="text-[15px] font-semibold tabular-nums">{formatKm(vehicle.currentKm, true)}</span>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Nenhuma manutenção programada"
              description="Defina a próxima revisão no cadastro da viatura."
              action={
                <Button variant="secondary" size="sm" asChild>
                  <Link to={`/vehicles/${id}/edit`}>Definir revisão</Link>
                </Button>
              }
            />
          )}
        </section>
      </div>

      <section aria-labelledby="problemas-titulo" className="flex flex-col gap-3.5">
        <SectionHeader
          id="problemas-titulo"
          title="Problemas abertos"
          count={issues?.length}
          actions={
            <Button variant="secondary" size="sm" asChild>
              <Link to={`/issues/new?vehicleId=${id}`}>
                <Plus />
                Novo problema
              </Link>
            </Button>
          }
        />
        {issues === undefined ? (
          <Loading text="Carregando problemas..." />
        ) : issues.length === 0 ? (
          <EmptyState title="Nenhum problema aberto" description="Os problemas relatados para esta viatura aparecem aqui." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {issues.map((issue) => (
              <IssueCard key={issue._id} issue={issue} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="historico-titulo" className="flex flex-col gap-3.5">
        <SectionHeader id="historico-titulo" title="Histórico de manutenções" />
        <EmptyState title="Em breve" description="O histórico de manutenções da viatura vai aparecer aqui." />
      </section>

      <Dialog open={confirmingDelete} onOpenChange={(open) => !open && !deleting && setConfirmingDelete(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir viatura?</DialogTitle>
            <DialogDescription>
              {vehicle.operationalPrefix} será removida da frota. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmingDelete(false)} disabled={deleting}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={() => void handleDelete()} disabled={deleting}>
              {deleting ? "Excluindo..." : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
