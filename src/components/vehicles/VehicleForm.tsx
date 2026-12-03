import { FormEvent, ReactNode, SelectHTMLAttributes, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { giroErrorBox } from "@/components/giro/styles";
import { cn } from "@/lib/utils";
import { Id } from "../../../convex/_generated/dataModel";

interface VehicleFormData {
  plate: string;
  brand: string;
  model: string;
  year: number;
  chassisNumber: string;
  renavam: string;
  operationalPrefix: string;
  typeId: Id<"vehicleTypes"> | "";
  nextMaintenanceKm?: number;
  ownershipType: "propria" | "locada";
  serviceType: "operational" | "backup";
}

interface VehicleFormProps {
  initialData?: VehicleFormData;
  vehicleTypes: Array<{
    _id: Id<"vehicleTypes">;
    name: string;
    description: string;
  }>;
  onSubmit: (data: VehicleFormData) => Promise<void>;
  onCancel: () => void;
  isEdit?: boolean;
}

function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-[20px] bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[17px] font-semibold">{title}</h2>
        {description && <p className="text-[13px] text-giro-muted">{description}</p>}
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  required,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true" className="text-giro-accent">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-giro-muted">{hint}</p>}
    </div>
  );
}

function NativeSelect({
  options,
  placeholder,
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-11 w-full appearance-none rounded-xl border border-giro-separator bg-white pr-10 pl-3.5 text-[15px] text-giro-fg outline-none transition-[color,box-shadow] focus-visible:border-giro-accent focus-visible:ring-[3px] focus-visible:ring-giro-accent/25 invalid:text-giro-muted",
          className,
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-giro-fg">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-giro-muted" />
    </div>
  );
}

export function VehicleForm({
  initialData,
  vehicleTypes,
  onSubmit,
  onCancel,
  isEdit = false,
}: VehicleFormProps) {
  const [formData, setFormData] = useState<VehicleFormData>(
    initialData || {
      plate: "",
      brand: "",
      model: "",
      year: new Date().getFullYear(),
      chassisNumber: "",
      renavam: "",
      operationalPrefix: "",
      typeId: "",
      nextMaintenanceKm: undefined,
      ownershipType: "propria",
      serviceType: "operational",
    },
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (vehicleTypes.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-[20px] bg-giro-warning-soft p-6 text-giro-warning-soft-foreground">
        <h2 className="text-[17px] font-semibold">Nenhum tipo de viatura cadastrado</h2>
        <p className="text-sm">
          É necessário cadastrar tipos de viatura antes de criar uma nova
          viatura. Entre em contato com o administrador do sistema.
        </p>
        <Button variant="secondary" className="bg-white" onClick={onCancel}>
          Voltar
        </Button>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.typeId) {
      setError("Selecione um tipo de viatura");
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar viatura");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-5">
      {error && (
        <div role="alert" className={giroErrorBox}>
          {error}
        </div>
      )}

      <FormSection title="Identificação" description="Como a viatura aparece na guarita e nos relatórios.">
        <Field id="operationalPrefix" label="Prefixo operacional" required>
          <Input
            id="operationalPrefix"
            value={formData.operationalPrefix}
            onChange={(e) =>
              setFormData({ ...formData, operationalPrefix: e.target.value })
            }
            placeholder="Ex: ABT-01"
            required
          />
        </Field>

        <Field id="plate" label="Placa" required>
          <Input
            id="plate"
            value={formData.plate}
            onChange={(e) =>
              setFormData({ ...formData, plate: e.target.value.toUpperCase() })
            }
            placeholder="Ex: ABC-1234"
            required
          />
        </Field>

        <Field id="typeId" label="Tipo de viatura" required>
          <NativeSelect
            id="typeId"
            value={formData.typeId}
            onChange={(e) =>
              setFormData({
                ...formData,
                typeId: e.target.value as Id<"vehicleTypes">,
              })
            }
            options={vehicleTypes.map((type) => ({
              value: type._id,
              label: `${type.name} - ${type.description}`,
            }))}
            placeholder="Selecione o tipo"
            required
          />
        </Field>
      </FormSection>

      <FormSection title="Veículo" description="Dados do documento do veículo.">
        <Field id="brand" label="Marca" required>
          <Input
            id="brand"
            value={formData.brand}
            onChange={(e) =>
              setFormData({ ...formData, brand: e.target.value })
            }
            placeholder="Ex: Mercedes-Benz"
            required
          />
        </Field>

        <Field id="model" label="Modelo" required>
          <Input
            id="model"
            value={formData.model}
            onChange={(e) =>
              setFormData({ ...formData, model: e.target.value })
            }
            placeholder="Ex: Atego 1719"
            required
          />
        </Field>

        <Field id="year" label="Ano" required>
          <Input
            id="year"
            type="number"
            value={formData.year}
            onChange={(e) =>
              setFormData({ ...formData, year: parseInt(e.target.value) })
            }
            min={1980}
            max={new Date().getFullYear() + 1}
            required
          />
        </Field>

        <Field id="chassisNumber" label="Nº do chassi" required>
          <Input
            id="chassisNumber"
            value={formData.chassisNumber}
            onChange={(e) =>
              setFormData({
                ...formData,
                chassisNumber: e.target.value.toUpperCase(),
              })
            }
            placeholder="Ex: 9BW..."
            required
          />
        </Field>

        <Field id="renavam" label="Renavam" required>
          <Input
            id="renavam"
            value={formData.renavam}
            onChange={(e) =>
              setFormData({ ...formData, renavam: e.target.value })
            }
            placeholder="Ex: 12345678900"
            required
          />
        </Field>
      </FormSection>

      <FormSection title="Uso e manutenção">
        <Field id="ownershipType" label="Propriedade" required>
          <NativeSelect
            id="ownershipType"
            value={formData.ownershipType}
            onChange={(e) =>
              setFormData({
                ...formData,
                ownershipType: e.target.value as VehicleFormData["ownershipType"],
              })
            }
            options={[
              { value: "propria", label: "Própria" },
              { value: "locada", label: "Locada" },
            ]}
            required
          />
        </Field>

        <Field id="serviceType" label="Uso atual" required>
          <NativeSelect
            id="serviceType"
            value={formData.serviceType}
            onChange={(e) =>
              setFormData({
                ...formData,
                serviceType: e.target.value as VehicleFormData["serviceType"],
              })
            }
            options={[
              { value: "operational", label: "Serviço operacional" },
              { value: "backup", label: "Backup" },
            ]}
            required
          />
        </Field>

        <Field
          id="nextMaintenanceKm"
          label="Próxima revisão (km)"
          hint="Opcional. KM da próxima manutenção preventiva."
        >
          <Input
            id="nextMaintenanceKm"
            type="number"
            value={formData.nextMaintenanceKm || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                nextMaintenanceKm: e.target.value ? parseInt(e.target.value) : undefined,
              })
            }
            min={0}
            placeholder="Ex: 15000"
          />
        </Field>
      </FormSection>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : isEdit ? "Salvar alterações" : "Cadastrar viatura"}
        </Button>
      </div>
    </form>
  );
}
