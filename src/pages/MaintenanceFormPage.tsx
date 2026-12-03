import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { EmptyState, PageContainer, PageHeader } from "@/components/giro/page";
import { MaintenanceForm } from "../components/maintenance/MaintenanceForm";
import { Loading } from "../components/common/Loading";

export function MaintenanceFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const vehicles = useQuery(api.vehicles.listSimple, {});
  const maintenance = useQuery(
    api.maintenanceRecords.get,
    id ? { id: id as Id<"maintenanceRecords"> } : "skip"
  );

  const createMaintenance = useMutation(api.maintenanceRecords.create);
  const updateMaintenance = useMutation(api.maintenanceRecords.update);

  const back = isEdit && id
    ? { to: `/maintenance/${id}`, label: "Manutenção" }
    : { to: "/maintenance", label: "Manutenções" };

  const handleSubmit = async (data: any) => {
    if (isEdit && id) {
      await updateMaintenance({
        id: id as Id<"maintenanceRecords">,
        ...data,
      });
      void navigate(`/maintenance/${id}`);
    } else {
      const newId = await createMaintenance(data);
      void navigate(`/maintenance/${newId}`);
    }
  };

  if (vehicles === undefined || (isEdit && maintenance === undefined)) {
    return <Loading text={isEdit ? "Carregando manutenção..." : "Carregando..."} />;
  }

  if (isEdit && maintenance === null) {
    return (
      <PageContainer>
        <PageHeader title="Editar manutenção" back={{ to: "/maintenance", label: "Manutenções" }} />
        <EmptyState
          title="Manutenção não encontrada"
          description="O registro pode ter sido excluído."
          action={<Button variant="secondary" asChild><Link to="/maintenance">Voltar para a lista</Link></Button>}
        />
      </PageContainer>
    );
  }

  const vehicleList = vehicles.map((v) => ({
    _id: v._id,
    operationalPrefix: v.operationalPrefix,
    plate: v.plate,
    currentKm: v.currentKm,
  }));

  return (
    <PageContainer className="max-w-[880px]">
      <PageHeader
        back={back}
        title={isEdit ? "Editar manutenção" : "Nova manutenção"}
        description={
          isEdit && maintenance
            ? `${maintenance.vehicle.operationalPrefix} · ${maintenance.vehicle.brand} ${maintenance.vehicle.model}`
            : "Registre o envio de uma viatura para manutenção."
        }
      />

      <MaintenanceForm
        key={id ?? "new"}
        initialData={
          isEdit && maintenance
            ? {
                vehicleId: maintenance.vehicle._id,
                type: maintenance.type,
                status: maintenance.status,
                seiProcessNumber: maintenance.seiProcessNumber,
                sentDate: maintenance.sentDate ? new Date(maintenance.sentDate) : undefined,
                returnDate: maintenance.returnDate ? new Date(maintenance.returnDate) : undefined,
                location: maintenance.location,
                kmAtMaintenance: maintenance.kmAtMaintenance,
                description: maintenance.description,
                notes: maintenance.notes,
              }
            : undefined
        }
        vehicles={vehicleList}
        onSubmit={handleSubmit}
        onCancel={() => void navigate(back.to)}
        isEdit={isEdit}
      />
    </PageContainer>
  );
}
