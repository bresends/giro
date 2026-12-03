import { FormEvent, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Redo2, Undo2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ComboboxSelect } from "@/components/common/ComboboxSelect";
import { DatePicker } from "../common/DatePicker";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatKm } from "@/lib/giro";
import { giroErrorBox } from "@/components/giro/styles";
import { EmptyState, giroPanel } from "@/components/giro/page";
import { MAINTENANCE_STATUS_LABELS, MAINTENANCE_STATUS_ORDER, MAINTENANCE_TYPE_LABELS } from "./maintenanceLabels";
import { Id } from "../../../convex/_generated/dataModel";

interface MaintenanceFormData {
  vehicleId: Id<"vehicles"> | "";
  type: "preventive" | "corrective";
  status: "awaiting_ceman" | "in_progress" | "completed" | "cancelled" | "scheduled";
  seiProcessNumber?: string;
  sentDate?: Date;
  returnDate?: Date;
  location?: string;
  kmAtMaintenance: number;
  description: string;
  notes?: string;
}

interface MaintenanceFormProps {
  initialData?: Partial<MaintenanceFormData>;
  vehicles: Array<{
    _id: Id<"vehicles">;
    operationalPrefix: string;
    plate: string;
    currentKm: number;
  }>;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
  isEdit?: boolean;
}

interface NotesEditorProps {
  value?: string;
  onChange: (value: string) => void;
}

function NotesEditor({ value, onChange }: NotesEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || "",
    editorProps: {
      attributes: {
        "aria-label": "Observações",
        class:
          "giro-prose min-h-32 px-3.5 py-2.5 text-[15px] outline-none [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.isEmpty ? "" : editor.getHTML());
    },
  });

  const toolbarButtonClass = "size-8 rounded-lg";

  return (
    <div className="overflow-hidden rounded-xl border border-giro-separator bg-white focus-within:border-giro-accent focus-within:ring-[3px] focus-within:ring-giro-accent/25">
      <div className="flex flex-wrap items-center gap-1 border-b border-giro-separator bg-giro-surface-2 p-1.5">
        <Button
          type="button"
          variant={editor?.isActive("bold") ? "secondary" : "ghost"}
          size="icon-sm"
          className={toolbarButtonClass}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          disabled={!editor?.can().chain().focus().toggleBold().run()}
          aria-label="Negrito"
          title="Negrito"
        >
          <Bold />
        </Button>
        <Button
          type="button"
          variant={editor?.isActive("italic") ? "secondary" : "ghost"}
          size="icon-sm"
          className={toolbarButtonClass}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          disabled={!editor?.can().chain().focus().toggleItalic().run()}
          aria-label="Itálico"
          title="Itálico"
        >
          <Italic />
        </Button>
        <div className="mx-1 h-5 w-px bg-giro-separator" />
        <Button
          type="button"
          variant={editor?.isActive("bulletList") ? "secondary" : "ghost"}
          size="icon-sm"
          className={toolbarButtonClass}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          aria-label="Lista"
          title="Lista"
        >
          <List />
        </Button>
        <Button
          type="button"
          variant={editor?.isActive("orderedList") ? "secondary" : "ghost"}
          size="icon-sm"
          className={toolbarButtonClass}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          aria-label="Lista numerada"
          title="Lista numerada"
        >
          <ListOrdered />
        </Button>
        <div className="mx-1 h-5 w-px bg-giro-separator" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={toolbarButtonClass}
          onClick={() => editor?.chain().focus().undo().run()}
          disabled={!editor?.can().chain().focus().undo().run()}
          aria-label="Desfazer"
          title="Desfazer"
        >
          <Undo2 />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={toolbarButtonClass}
          onClick={() => editor?.chain().focus().redo().run()}
          disabled={!editor?.can().chain().focus().redo().run()}
          aria-label="Refazer"
          title="Refazer"
        >
          <Redo2 />
        </Button>
      </div>
      <EditorContent
        id="notes"
        editor={editor}
        className={cn(
          "cursor-text",
          "[&_.ProseMirror-focused]:outline-none",
          "[&_.ProseMirror_p:first-child]:mt-0",
          "[&_.ProseMirror_p:last-child]:mb-0"
        )}
      />
    </div>
  );
}

export function MaintenanceForm({
  initialData,
  vehicles,
  onSubmit,
  onCancel,
  isEdit = false,
}: MaintenanceFormProps) {
  const [formData, setFormData] = useState<MaintenanceFormData>(
    initialData
      ? {
          vehicleId: initialData.vehicleId || "",
          type: initialData.type || "preventive",
          status: initialData.status || "awaiting_ceman",
          seiProcessNumber: initialData.seiProcessNumber || "",
          sentDate: initialData.sentDate,
          returnDate: initialData.returnDate,
          location: initialData.location || "",
          kmAtMaintenance: initialData.kmAtMaintenance || 0,
          description: initialData.description || "",
          notes: initialData.notes || "",
        }
      : {
          vehicleId: "",
          type: "preventive",
          status: "awaiting_ceman",
          seiProcessNumber: "",
          sentDate: undefined,
          returnDate: undefined,
          location: "",
          kmAtMaintenance: 0,
          description: "",
          notes: "",
        }
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (vehicles.length === 0) {
    return (
      <EmptyState
        title="Nenhuma viatura cadastrada"
        description="Cadastre viaturas antes de registrar uma manutenção."
        action={<Button variant="secondary" onClick={onCancel}>Voltar</Button>}
      />
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.vehicleId) {
      setError("Selecione uma viatura");
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert dates to timestamps
      const submitData: any = {
        type: formData.type,
        status: formData.status,
        kmAtMaintenance: formData.kmAtMaintenance,
        description: formData.description,
      };

      if (!isEdit) {
        submitData.vehicleId = formData.vehicleId;
      }

      if (formData.seiProcessNumber) {
        submitData.seiProcessNumber = formData.seiProcessNumber;
      }

      if (formData.sentDate) {
        submitData.sentDate = formData.sentDate.getTime();
      }

      if (formData.returnDate) {
        submitData.returnDate = formData.returnDate.getTime();
      }

      if (formData.location) {
        submitData.location = formData.location;
      }

      if (formData.notes) {
        submitData.notes = formData.notes;
      }

      await onSubmit(submitData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar manutenção");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedVehicle = vehicles.find((v) => v._id === formData.vehicleId);

  const section = cn(giroPanel, "flex flex-col gap-5 p-6");
  const sectionTitle = "text-[17px] font-semibold";
  const required = <span className="text-giro-accent">*</span>;

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-5">
      {error && (
        <p role="alert" className={giroErrorBox}>
          {error}
        </p>
      )}

      <section aria-labelledby="manutencao-viatura-titulo" className={section}>
        <h2 id="manutencao-viatura-titulo" className={sectionTitle}>Viatura e situação</h2>
        <div className="flex flex-col gap-2">
          <ComboboxSelect
            label="Viatura"
            value={formData.vehicleId}
            onValueChange={(value) => {
              const selectedVehicle = vehicles.find((v) => v._id === value);
              setFormData({
                ...formData,
                vehicleId: value as Id<"vehicles">,
                kmAtMaintenance: selectedVehicle?.currentKm || 0,
              });
            }}
            options={vehicles.map((vehicle) => ({
              value: vehicle._id,
              label: `${vehicle.operationalPrefix} · ${vehicle.plate}`,
            }))}
            placeholder="Selecione a viatura"
            required
            disabled={isEdit}
          />
          {selectedVehicle && (
            <p className="text-[13px] text-giro-muted">
              KM atual da viatura: <span className="font-semibold text-giro-fg tabular-nums">{formatKm(selectedVehicle.currentKm, true)}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ComboboxSelect
            label="Tipo"
            value={formData.type}
            onValueChange={(value) =>
              setFormData({
                ...formData,
                type: value as "preventive" | "corrective",
              })
            }
            options={[
              { value: "preventive", label: MAINTENANCE_TYPE_LABELS.preventive },
              { value: "corrective", label: MAINTENANCE_TYPE_LABELS.corrective },
            ]}
            required
          />

          <ComboboxSelect
            label="Status"
            value={formData.status}
            onValueChange={(value) =>
              setFormData({
                ...formData,
                status: value as MaintenanceFormData["status"],
              })
            }
            options={MAINTENANCE_STATUS_ORDER.map((status) => ({ value: status, label: MAINTENANCE_STATUS_LABELS[status] }))}
            required
          />
        </div>
      </section>

      <section aria-labelledby="manutencao-servico-titulo" className={section}>
        <h2 id="manutencao-servico-titulo" className={sectionTitle}>Serviço</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
          <div className="flex flex-col gap-2">
            <Label htmlFor="description"><span>Descrição {required}</span></Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Ex: Troca de óleo e filtros"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="kmAtMaintenance"><span>KM na manutenção {required}</span></Label>
            <Input
              id="kmAtMaintenance"
              type="number"
              inputMode="numeric"
              value={formData.kmAtMaintenance}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  kmAtMaintenance: parseInt(e.target.value) || 0,
                })
              }
              min={0}
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="notes">Observações</Label>
          <NotesEditor
            value={formData.notes}
            onChange={(notes) => setFormData({ ...formData, notes })}
          />
        </div>
      </section>

      <section aria-labelledby="manutencao-envio-titulo" className={section}>
        <h2 id="manutencao-envio-titulo" className={sectionTitle}>Envio e retorno</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="sentDate">Data de envio</Label>
            <DatePicker
              id="sentDate"
              value={formData.sentDate}
              onChange={(date) => setFormData({ ...formData, sentDate: date })}
              placeholder="Selecione a data de envio"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="returnDate">Data de retorno</Label>
            <DatePicker
              id="returnDate"
              value={formData.returnDate}
              onChange={(date) => setFormData({ ...formData, returnDate: date })}
              placeholder="Selecione a data de retorno"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="location">Oficina</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              placeholder="Ex: Oficina Central, Terceirizada XYZ"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="seiProcessNumber">Número do processo SEI</Label>
            <Input
              id="seiProcessNumber"
              value={formData.seiProcessNumber}
              onChange={(e) =>
                setFormData({ ...formData, seiProcessNumber: e.target.value })
              }
              placeholder="Ex: 20250001100000"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : isEdit ? "Salvar alterações" : "Registrar manutenção"}
        </Button>
      </div>
    </form>
  );
}
