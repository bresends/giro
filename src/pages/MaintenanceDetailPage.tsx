import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { IconEditar, IconExcluir } from "@/components/giro/icons";
import { VehicleIllustration } from "@/components/giro/VehicleIllustration";
import { EmptyState, PageContainer, PageHeader, giroPanel } from "@/components/giro/page";
import { formatKm } from "@/lib/giro";
import { cn } from "@/lib/utils";
import { MaintenanceStatusBadge } from "../components/maintenance/MaintenanceStatusBadge";
import { MaintenanceTypeBadge } from "../components/maintenance/MaintenanceTypeBadge";
import { DeleteMaintenanceDialog } from "../components/maintenance/DeleteMaintenanceDialog";
import { formatDateTime, formatLongDateOnly } from "../components/maintenance/maintenanceLabels";
import { Loading } from "../components/common/Loading";

const BACK = { to: "/maintenance", label: "Manutenções" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-giro-muted">{label}</dt>
      <dd className="text-[15px] font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

export function MaintenanceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const maintenance = useQuery(
    api.maintenanceRecords.get,
    id ? { id: id as Id<"maintenanceRecords"> } : "skip"
  );
  const deleteMaintenance = useMutation(api.maintenanceRecords.remove);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteMaintenance({ id: id as Id<"maintenanceRecords"> });
      toast.success("Manutenção excluída.");
      void navigate("/maintenance");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir manutenção");
      setDeleting(false);
    }
  };

  if (!id || maintenance === null) {
    return (
      <PageContainer>
        <PageHeader title="Manutenção" back={BACK} />
        <EmptyState
          title="Manutenção não encontrada"
          description="O registro pode ter sido excluído."
          action={<Button variant="secondary" asChild><Link to="/maintenance">Voltar para a lista</Link></Button>}
        />
      </PageContainer>
    );
  }

  if (maintenance === undefined) {
    return <Loading text="Carregando manutenção..." />;
  }

  const { vehicle } = maintenance;

  return (
    <PageContainer className="max-w-[1040px]">
      <PageHeader
        back={BACK}
        title={`Manutenção · ${vehicle.operationalPrefix}`}
        description={`${vehicle.brand} ${vehicle.model} · ${vehicle.plate}`}
        meta={
          <div className="flex gap-1.5">
            <MaintenanceStatusBadge status={maintenance.status} />
            <MaintenanceTypeBadge type={maintenance.type} />
          </div>
        }
        actions={
          <>
            <Button variant="secondary" className="text-giro-accent hover:bg-giro-accent-soft" onClick={() => setConfirmOpen(true)}>
              <IconExcluir />Excluir
            </Button>
            <Button size="lg" asChild>
              <Link to={`/maintenance/${id}/edit`}><IconEditar />Editar</Link>
            </Button>
          </>
        }
      />

      <section aria-labelledby="manutencao-dados" className={cn(giroPanel, "flex flex-col gap-5 p-6")}>
        <div className="flex flex-col gap-1">
          <h2 id="manutencao-dados" className="text-xs text-giro-muted">Descrição</h2>
          <p className="text-[17px] font-semibold">{maintenance.description}</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl bg-giro-surface-2 px-5 py-4 md:grid-cols-3">
          <Field label="KM na manutenção">{formatKm(maintenance.kmAtMaintenance, true)}</Field>
          <Field label="Envio">{maintenance.sentDate ? formatLongDateOnly(maintenance.sentDate) : "—"}</Field>
          <Field label="Retorno">{maintenance.returnDate ? formatLongDateOnly(maintenance.returnDate) : "—"}</Field>
          <Field label="Oficina">{maintenance.location || "—"}</Field>
          <Field label="Processo SEI">{maintenance.seiProcessNumber || "—"}</Field>
        </dl>

        {maintenance.notes && (
          <div className="flex flex-col gap-1.5">
            <h3 className="text-xs text-giro-muted">Observações</h3>
            <div
              className="giro-prose text-[15px] [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: maintenance.notes }}
            />
          </div>
        )}

        <p className="border-t border-giro-separator pt-4 text-xs text-giro-muted">
          Criado em {formatDateTime(maintenance.createdAt)} · Atualizado em {formatDateTime(maintenance.updatedAt)}
        </p>
      </section>

      <section aria-labelledby="manutencao-viatura" className="flex flex-col gap-3.5">
        <h2 id="manutencao-viatura" className="text-[17px] font-semibold">Viatura</h2>
        <Link
          to={`/vehicles/${vehicle._id}`}
          className={cn(giroPanel, "flex items-center justify-between gap-4 p-5 transition-colors hover:bg-giro-surface-2 focus-visible:outline-2 focus-visible:outline-giro-accent")}
        >
          <div className="flex min-w-0 flex-col gap-2">
            <span className="w-fit rounded-md border border-giro-separator px-1.5 py-0.5 text-[13px] font-bold tracking-[0.3px]">
              {vehicle.operationalPrefix}
            </span>
            <span className="truncate text-[15px] font-semibold">{vehicle.brand} {vehicle.model}</span>
            <span className="text-xs text-giro-muted">{vehicle.plate} · Ver viatura</span>
          </div>
          <VehicleIllustration type={vehicle.type?.name} />
        </Link>
      </section>

      <DeleteMaintenanceDialog
        open={confirmOpen}
        vehiclePrefix={vehicle.operationalPrefix}
        deleting={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </PageContainer>
  );
}
