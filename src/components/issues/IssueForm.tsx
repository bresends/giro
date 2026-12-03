import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { giroPanel } from "@/components/giro/page";
import { cn } from "@/lib/utils";
import { Id } from "../../../convex/_generated/dataModel";
import { ComboboxSelect } from "@/components/common/ComboboxSelect";
import { ISSUE_SEVERITY_LABELS, ISSUE_STATUS_LABELS, type IssueSeverity, type IssueStatus } from "./issueLabels";

export interface IssueFormData {
  vehicleId: Id<"vehicles"> | "";
  title: string;
  description: string;
  severity: IssueSeverity;
  status?: IssueStatus;
}

interface IssueFormProps {
  initialData?: IssueFormData;
  vehicles: Array<{
    _id: Id<"vehicles">;
    operationalPrefix: string;
    plate: string;
  }>;
  onSubmit: (data: IssueFormData) => Promise<void>;
  onCancel: () => void;
  isEdit?: boolean;
}

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

function Required() {
  return <span aria-hidden="true" className="text-giro-accent">*</span>;
}

export function IssueForm({ initialData, vehicles, onSubmit, onCancel, isEdit = false }: IssueFormProps) {
  const [formData, setFormData] = useState<IssueFormData>(
    initialData || {
      vehicleId: "",
      title: "",
      description: "",
      severity: "medium",
      status: "open",
    },
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.vehicleId) {
      setError("Selecione uma viatura");
      return;
    }
    if (!formData.title.trim()) {
      setError("O título é obrigatório");
      return;
    }
    if (!formData.description.trim()) {
      setError("A descrição é obrigatória");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar problema");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className={cn(giroPanel, "flex flex-col gap-5 p-6")}>
      <h2 className="text-[17px] font-semibold">{isEdit ? "Dados do problema" : "Registro do problema"}</h2>

      {error && (
        <p role="alert" className="rounded-2xl bg-giro-accent-soft px-4 py-3 text-sm text-giro-accent-soft-foreground">
          {error}
        </p>
      )}

      <ComboboxSelect
        label="Viatura"
        value={formData.vehicleId}
        onValueChange={(value) => setFormData({ ...formData, vehicleId: value as Id<"vehicles"> })}
        options={vehicles.map((vehicle) => ({
          value: vehicle._id,
          label: `${vehicle.operationalPrefix} · ${vehicle.plate}`,
        }))}
        placeholder="Selecione a viatura"
        required
        disabled={isEdit}
      />

      <div className="flex flex-col gap-2">
        <Label htmlFor="title" className="gap-1">
          Título <Required />
        </Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Ex.: pneu furado, luz queimada"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description" className="gap-1">
          Descrição <Required />
        </Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descreva o problema em detalhes"
          rows={4}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ComboboxSelect
          label="Gravidade"
          value={formData.severity}
          onValueChange={(value) => setFormData({ ...formData, severity: value as IssueSeverity })}
          options={toOptions(ISSUE_SEVERITY_LABELS)}
          required
        />
        {isEdit && (
          <ComboboxSelect
            label="Status"
            value={formData.status || "open"}
            onValueChange={(value) => setFormData({ ...formData, status: value as IssueStatus })}
            options={toOptions(ISSUE_STATUS_LABELS)}
            required
          />
        )}
      </div>

      <div className="flex flex-col-reverse gap-2.5 border-t border-giro-separator pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : isEdit ? "Salvar alterações" : "Registrar problema"}
        </Button>
      </div>
    </form>
  );
}
