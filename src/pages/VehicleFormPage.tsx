import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { VehicleForm } from "../components/vehicles/VehicleForm";
import { Loading } from "../components/common/Loading";
import { Button } from "@/components/ui/button";
import { EmptyState, PageContainer, PageHeader } from "@/components/giro/page";

export function VehicleFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const vehicleTypes = useQuery(api.vehicleTypes.list);
  const vehicle = useQuery(
    api.vehicles.get,
    id ? { id: id as Id<"vehicles"> } : "skip"
  );

  const createVehicle = useMutation(api.vehicles.create);
  const updateVehicle = useMutation(api.vehicles.update);

  const handleSubmit = async (data: any) => {
    if (isEdit && id) {
      await updateVehicle({
        id: id as Id<"vehicles">,
        ...data,
      });
      void navigate(`/vehicles/${id}`);
    } else {
      const newId = await createVehicle(data);
      void navigate(`/vehicles/${newId}`);
    }
  };

  const backTo = isEdit && id ? `/vehicles/${id}` : "/vehicles";
  const handleCancel = () => void navigate(backTo);

  if (vehicleTypes === undefined || (isEdit && vehicle === undefined)) {
    return <Loading text={isEdit ? "Carregando viatura..." : "Carregando..."} />;
  }

  if (isEdit && vehicle === null) {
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

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        back={{ to: backTo, label: isEdit ? "Voltar para a viatura" : "Viaturas" }}
        title={isEdit && vehicle ? `Editar ${vehicle.operationalPrefix}` : "Nova viatura"}
        description={
          isEdit
            ? "Atualize as informações da viatura."
            : "Preencha os dados para cadastrar uma nova viatura."
        }
      />

      <VehicleForm
        key={id ?? "new"}
        initialData={
          isEdit && vehicle
            ? {
                plate: vehicle.plate,
                brand: vehicle.brand,
                model: vehicle.model,
                year: vehicle.year,
                chassisNumber: vehicle.chassisNumber,
                renavam: vehicle.renavam,
                operationalPrefix: vehicle.operationalPrefix,
                typeId: vehicle.typeId,
                nextMaintenanceKm: vehicle.nextMaintenanceKm,
                ownershipType: vehicle.ownershipType,
                serviceType: vehicle.serviceType,
              }
            : undefined
        }
        vehicleTypes={vehicleTypes || []}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isEdit={isEdit}
      />
    </PageContainer>
  );
}
