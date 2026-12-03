import { useState, type ReactNode } from "react";
import { useMutation, useQuery } from "convex/react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, PageContainer, PageHeader, giroPanel } from "@/components/giro/page";
import { cn } from "@/lib/utils";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Loading } from "../components/common/Loading";
import { IssueStatusBadge } from "../components/issues/IssueStatusBadge";
import { IssueSeverityBadge } from "../components/issues/IssueSeverityBadge";

const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
      <dt className="text-xs text-giro-muted">{label}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  );
}

const back = { to: "/issues", label: "Problemas" };

export function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const issue = useQuery(api.vehicleIssues.get, id ? { id: id as Id<"vehicleIssues"> } : "skip");
  const deleteIssue = useMutation(api.vehicleIssues.remove);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteIssue({ id: id as Id<"vehicleIssues"> });
      toast.success("Problema excluído.");
      void navigate("/issues");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir problema");
      setDeleting(false);
    }
  };

  if (!id) {
    return (
      <PageContainer>
        <PageHeader title="Problema" back={back} />
        <EmptyState title="Problema não informado" description="Abra um problema a partir da lista." />
      </PageContainer>
    );
  }

  if (issue === undefined) {
    return <Loading text="Carregando problema..." />;
  }

  if (issue === null) {
    return (
      <PageContainer>
        <PageHeader title="Problema" back={back} />
        <EmptyState
          title="Problema não encontrado"
          description="Ele pode ter sido excluído."
          action={<Button variant="secondary" asChild><Link to="/issues">Ver problemas</Link></Button>}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        back={back}
        title={issue.title}
        meta={
          <div className="flex gap-1.5">
            <IssueSeverityBadge severity={issue.severity} />
            <IssueStatusBadge status={issue.status} />
          </div>
        }
        description={issue.vehicle ? `${issue.vehicle.operationalPrefix} · ${issue.vehicle.plate}` : undefined}
        actions={
          <>
            <Button variant="secondary" className="text-giro-accent hover:bg-giro-accent-soft" onClick={() => setConfirmOpen(true)}>
              <Trash2 />
              Excluir
            </Button>
            <Button size="lg" asChild>
              <Link to={`/issues/${id}/edit`}><Pencil />Editar</Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-labelledby="descricao-titulo" className={cn(giroPanel, "flex flex-col gap-3 p-6")}>
          <h2 id="descricao-titulo" className="text-[17px] font-semibold">Descrição</h2>
          <p className="giro-prose text-[15px] whitespace-pre-wrap">{issue.description}</p>
        </section>

        <section aria-labelledby="detalhes-titulo" className={cn(giroPanel, "flex flex-col gap-3 p-6")}>
          <h2 id="detalhes-titulo" className="text-[17px] font-semibold">Detalhes</h2>
          <dl className="flex flex-col divide-y divide-giro-separator">
            <Detail label="Reportado em">
              <span className="tabular-nums">{dateTime.format(new Date(issue.reportedDate))}</span>
            </Detail>
            {issue.resolvedDate && (
              <Detail label="Resolvido em">
                <span className="tabular-nums">{dateTime.format(new Date(issue.resolvedDate))}</span>
              </Detail>
            )}
            {issue.vehicle && (
              <Detail label="Viatura">
                <Link to={`/vehicles/${issue.vehicle._id}`} className="text-giro-accent-soft-foreground hover:underline">
                  {issue.vehicle.operationalPrefix} · {issue.vehicle.plate}
                </Link>
              </Detail>
            )}
            {issue.maintenanceRecord && (
              <Detail label="Manutenção vinculada">
                <Link to={`/maintenance/${issue.maintenanceRecordId}`} className="text-giro-accent-soft-foreground hover:underline">
                  Ver manutenção
                </Link>
              </Detail>
            )}
          </dl>
        </section>
      </div>

      <Dialog open={confirmOpen} onOpenChange={(open) => !deleting && setConfirmOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir problema?</DialogTitle>
            <DialogDescription>
              “{issue.title}” será apagado. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)} disabled={deleting}>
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
