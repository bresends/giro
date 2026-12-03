import { EmptyState } from "@/components/giro/page";
import { VehicleCard, type VehicleCardData } from "./VehicleCard";

export function VehicleList({ vehicles }: { vehicles: VehicleCardData[] }) {
  if (vehicles.length === 0) {
    return (
      <EmptyState
        title="Nenhuma viatura encontrada"
        description="Cadastre viaturas para começar a gerenciar a frota."
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {vehicles.map((vehicle) => (
        <li key={vehicle._id}>
          <VehicleCard vehicle={vehicle} />
        </li>
      ))}
    </ul>
  );
}
