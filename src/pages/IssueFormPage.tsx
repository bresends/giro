import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { IssueForm, type IssueFormData } from "../components/issues/IssueForm";
import { Loading } from "../components/common/Loading";
import { Button } from "@/components/ui/button";
import { EmptyState, PageContainer, PageHeader } from "@/components/giro/page";

export function IssueFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const vehicles = useQuery(api.vehicles.listSimple, {});
  const issue = useQuery(api.vehicleIssues.get, id ? { id: id as Id<"vehicleIssues"> } : "skip");

  const createIssue = useMutation(api.vehicleIssues.create);
  const updateIssue = useMutation(api.vehicleIssues.update);

  const back = isEdit && id ? { to: `/issues/${id}`, label: "Problema" } : { to: "/issues", label: "Problemas" };

  const handleSubmit = async (data: IssueFormData) => {
    if (isEdit && id) {
      await updateIssue({
        id: id as Id<"vehicleIssues">,
        title: data.title,
        description: data.description,
        severity: data.severity,
        status: data.status ?? "open",
      });
      void navigate(`/issues/${id}`);
    } else {
      const newId = await createIssue({
        vehicleId: data.vehicleId as Id<"vehicles">,
        title: data.title,
        description: data.description,
        severity: data.severity,
      });
      void navigate(`/issues/${newId}`);
    }
  };

  if (vehicles === undefined || (isEdit && issue === undefined)) {
    return <Loading text={isEdit ? "Carregando problema..." : "Carregando..."} />;
  }

  if (isEdit && issue === null) {
    return (
      <PageContainer>
        <PageHeader title="Editar problema" back={{ to: "/issues", label: "Problemas" }} />
        <EmptyState
          title="Problema não encontrado"
          description="Ele pode ter sido excluído."
          action={<Button variant="secondary" asChild><Link to="/issues">Ver problemas</Link></Button>}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-[880px]">
      <PageHeader
        back={back}
        title={isEdit ? "Editar problema" : "Novo problema"}
        description={isEdit ? "Atualize as informações e o andamento do problema." : "Registre um defeito ou ocorrência em uma viatura."}
      />
      <IssueForm
        key={id ?? "new"}
        initialData={
          isEdit && issue
            ? {
                vehicleId: issue.vehicleId,
                title: issue.title,
                description: issue.description,
                severity: issue.severity,
                status: issue.status,
              }
            : undefined
        }
        vehicles={vehicles.map((v) => ({ _id: v._id, operationalPrefix: v.operationalPrefix, plate: v.plate }))}
        onSubmit={handleSubmit}
        onCancel={() => void navigate(back.to)}
        isEdit={isEdit}
      />
    </PageContainer>
  );
}
