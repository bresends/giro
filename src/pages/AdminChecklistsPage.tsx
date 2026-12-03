import { useMutation, useQuery } from "convex/react";
import { useState, useEffect, type ReactNode } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { DatePicker } from "../components/common/DatePicker";
import { SimpleSelect } from "../components/common/SimpleSelect";
import { ChecklistTemplateEditor } from "../components/checklists/ChecklistTemplateEditor";
import { Loading } from "../components/common/Loading";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { EmptyState, Metric, MetricsPanel, PageContainer, PageHeader, SectionHeader, giroPanel } from "@/components/giro/page";
import { giroCombobox, giroDialog, giroDialogDescription, giroDialogTitle, giroSelect } from "@/components/giro/styles";
import { IconEditar, IconExcluir } from "@/components/giro/icons";
import { formatTime } from "@/lib/giro";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { toast } from "sonner";

type Tab = "submissions" | "templates" | "functions";

const TABS: { value: Tab; label: string }[] = [
  { value: "submissions", label: "Conferências do dia" },
  { value: "templates", label: "Modelos de checklist" },
  { value: "functions", label: "Funções operacionais" },
];

type ChipTone = "success" | "accent" | "warning" | "neutral";

const CHIP_TONES: Record<ChipTone, string> = {
  success: "bg-giro-success-soft text-giro-success-soft-foreground",
  accent: "bg-giro-accent-soft text-giro-accent-soft-foreground",
  warning: "bg-giro-warning-soft text-giro-warning-soft-foreground",
  neutral: "bg-giro-neutral text-giro-neutral-foreground",
};

function StatusChip({ tone, children }: { tone: ChipTone; children: ReactNode }) {
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap", CHIP_TONES[tone])}>
      {children}
    </span>
  );
}

function RoleStatus({
  label,
  submission,
  onManageSei,
}: {
  label: string;
  submission: any;
  onManageSei: (submission: any) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-giro-surface-2 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-giro-muted">{label}</span>
        {submission ? (
          submission.hasAlterations ? (
            <StatusChip tone="accent">Com alterações</StatusChip>
          ) : (
            <StatusChip tone="success">Sem alterações</StatusChip>
          )
        ) : (
          <StatusChip tone="neutral">Pendente</StatusChip>
        )}
      </div>
      {submission && (
        <div className="flex flex-col gap-0.5">
          <span className="truncate text-sm font-medium">{submission.userName}</span>
          <span className="text-xs text-giro-muted tabular-nums">Enviado às {formatTime(submission.createdAt)}</span>
        </div>
      )}
      {submission?.hasAlterations && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {submission.seiProcessNumber ? (
            <StatusChip tone="neutral">SEI {submission.seiProcessNumber}</StatusChip>
          ) : (
            <StatusChip tone="warning">SEI pendente</StatusChip>
          )}
          <Button size="xs" variant="outline" onClick={() => onManageSei(submission)}>
            Gerenciar SEI
          </Button>
        </div>
      )}
    </div>
  );
}

export function AdminChecklistsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("submissions");
  const vehicles = useQuery(api.vehicles.list, {});
  const opFunctions = useQuery(api.vehicleChecklists.listOperationalFunctions, {});

  const [functionModalOpen, setFunctionModalOpen] = useState(false);
  const [editingFunction, setEditingFunction] = useState<any>(null);
  const [functionFormData, setFunctionFormData] = useState({
    name: "",
    description: "",
    active: true,
  });
  const [deleteTarget, setDeleteTarget] = useState<{ id: Id<"operationalFunctions">; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const saveFunctionMutation = useMutation(api.vehicleChecklists.saveOperationalFunction);
  const removeFunctionMutation = useMutation(api.vehicleChecklists.removeOperationalFunction);

  const handleOpenFunctionModal = (func?: any) => {
    if (func) {
      setEditingFunction(func);
      setFunctionFormData({
        name: func.name,
        description: func.description || "",
        active: func.active,
      });
    } else {
      setEditingFunction(null);
      setFunctionFormData({
        name: "",
        description: "",
        active: true,
      });
    }
    setFunctionModalOpen(true);
  };

  const handleSaveFunction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!functionFormData.name.trim()) {
      toast.error("O nome da função é obrigatório");
      return;
    }

    try {
      await saveFunctionMutation({
        id: editingFunction?._id || undefined,
        name: functionFormData.name.trim(),
        description: functionFormData.description.trim() || undefined,
        active: functionFormData.active,
      });
      toast.success(editingFunction ? "Função atualizada." : "Função criada.");
      setFunctionModalOpen(false);
    } catch {
      toast.error("Erro ao salvar função operacional");
    }
  };

  const handleConfirmDeleteFunction = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await removeFunctionMutation({ id: deleteTarget.id });
      toast.success("Função operacional excluída.");
      setDeleteTarget(null);
    } catch {
      toast.error("Erro ao excluir função operacional.");
    } finally {
      setDeleting(false);
    }
  };

  const seedMutation = useMutation(api.vehicleChecklists.seed);
  const migrateMutation = useMutation(api.vehicleChecklists.migrateToOperationalFunctions);
  useEffect(() => {
    void seedMutation();
    void migrateMutation();
  }, [seedMutation, migrateMutation]);

  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  // Plantão de 24h: 07:00 do dia escolhido até 07:00 do dia seguinte
  const getShiftRange = (date: Date) => {
    const tz = Temporal.Now.timeZoneId();
    const instant = Temporal.Instant.fromEpochMilliseconds(date.getTime());
    const zonedDateTime = instant.toZonedDateTimeISO(tz);

    const shiftStart = zonedDateTime.with({
      hour: 7,
      minute: 0,
      second: 0,
      millisecond: 0,
      microsecond: 0,
      nanosecond: 0,
    });

    const shiftEnd = shiftStart.add({ days: 1 });

    return {
      startMs: shiftStart.epochMilliseconds,
      endMs: shiftEnd.epochMilliseconds,
    };
  };

  const { startMs, endMs } = getShiftRange(selectedDate);

  const dailyStatus = useQuery(api.vehicleChecklists.listDailyStatus, { startMs, endMs });

  const [selectedTemplateFunction, setSelectedTemplateFunction] = useState<Id<"operationalFunctions"> | "">("");
  const [selectedTemplateRole, setSelectedTemplateRole] = useState<"motorista" | "comandante" | "">("");

  const templateData = useQuery(
    api.vehicleChecklists.getTemplate,
    selectedTemplateFunction && selectedTemplateRole
      ? { operationalFunctionId: selectedTemplateFunction, role: selectedTemplateRole }
      : "skip"
  );

  const saveTemplateMutation = useMutation(api.vehicleChecklists.saveTemplate);
  const assignVehicleMutation = useMutation(api.vehicleChecklists.assignVehicle);
  const updateSeiDetailsMutation = useMutation(api.vehicleChecklists.updateSeiDetails);

  const [seiModalOpen, setSeiModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [seiFormData, setSeiFormData] = useState({
    seiProcessNumber: "",
    seiStatus: "pending" as "pending" | "in_progress" | "resolved" | "no_action_needed",
    adminNotes: "",
  });

  const handleOpenSeiModal = (submission: any) => {
    setSelectedSubmission(submission);
    setSeiFormData({
      seiProcessNumber: submission.seiProcessNumber || "",
      seiStatus: submission.seiStatus || "pending",
      adminNotes: submission.adminNotes || "",
    });
    setSeiModalOpen(true);
  };

  const handleSaveSeiDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    try {
      await updateSeiDetailsMutation({
        submissionId: selectedSubmission._id,
        seiProcessNumber: seiFormData.seiProcessNumber || undefined,
        seiStatus: seiFormData.seiStatus,
        adminNotes: seiFormData.adminNotes || undefined,
      });
      toast.success("Processo SEI atualizado.");
      setSeiModalOpen(false);
    } catch {
      toast.error("Erro ao salvar detalhes do processo SEI");
    }
  };

  const handleSaveTemplate = async (content: string) => {
    if (!selectedTemplateFunction || !selectedTemplateRole) {
      toast.error("Função e papel de serviço inválidos");
      return;
    }

    try {
      await saveTemplateMutation({
        operationalFunctionId: selectedTemplateFunction,
        role: selectedTemplateRole,
        content,
      });
      toast.success("Lista de materiais salva.");
    } catch {
      toast.error("Erro ao salvar o modelo");
    }
  };

  const handleAssignVehicle = async (opFunctionId: Id<"operationalFunctions">, vehicleId: string) => {
    try {
      await assignVehicleMutation({
        operationalFunctionId: opFunctionId,
        vehicleId: vehicleId ? (vehicleId as Id<"vehicles">) : undefined,
      });
      toast.success("Viatura vinculada à função.");
    } catch {
      toast.error("Erro ao vincular a viatura à função.");
    }
  };

  const functionOptions = (opFunctions || []).map((f) => ({ value: f._id, label: f.name }));
  const divergences = dailyStatus?.filter((s: any) => s.motorista?.hasAlterations || s.comandante?.hasAlterations).length ?? 0;

  return (
    <PageContainer>
      <PageHeader
        title="Checklists de viaturas"
        description="Conferência diária dos materiais operacionais por função."
        actions={
          activeTab === "functions" ? (
            <Button size="lg" onClick={() => handleOpenFunctionModal()}>
              <Plus />
              Nova função
            </Button>
          ) : undefined
        }
      />

      <div role="tablist" aria-label="Seções de checklists" className="flex w-full max-w-full gap-1 overflow-x-auto rounded-full bg-giro-default p-1 [scrollbar-width:none] sm:w-fit">
        {TABS.map((tab) => {
          const selected = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "inline-flex h-9 shrink-0 items-center rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-giro-accent",
                selected ? "bg-white font-semibold text-giro-fg" : "text-giro-muted hover:text-giro-fg",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "submissions" && (
        <>
          <section aria-labelledby="conferencias-resumo" className="flex flex-col gap-3.5">
            <SectionHeader
              id="conferencias-resumo"
              title="Resumo do plantão"
              description="Plantão das 07:00 do dia escolhido às 07:00 do dia seguinte."
              actions={
                <div className="w-full sm:w-64">
                  <DatePicker value={selectedDate} onChange={(date) => date && setSelectedDate(date)} />
                </div>
              }
            />
            {dailyStatus && (
              <MetricsPanel className="xl:grid-cols-4">
                <Metric label="Funções" value={dailyStatus.length} sub="Cadastradas" />
                <Metric
                  label="Motoristas"
                  value={`${dailyStatus.filter((s: any) => s.motorista).length}/${dailyStatus.length}`}
                  sub="Conferências enviadas"
                />
                <Metric
                  label="Comandantes"
                  value={`${dailyStatus.filter((s: any) => s.comandante).length}/${dailyStatus.length}`}
                  sub="Conferências enviadas"
                />
                <Metric
                  label="Divergências"
                  value={divergences}
                  sub={divergences > 0 ? "Exigem processo SEI" : "Tudo conferido"}
                  tone={divergences > 0 ? "accent" : undefined}
                />
              </MetricsPanel>
            )}
          </section>

          <section aria-labelledby="conferencias-titulo" className="flex flex-col gap-3.5">
            <SectionHeader id="conferencias-titulo" title="Conferências por função" count={dailyStatus?.length} />
            {dailyStatus === undefined ? (
              <Loading text="Carregando conferências..." />
            ) : dailyStatus.length === 0 ? (
              <EmptyState title="Nenhuma função operacional" description="Cadastre funções na aba Funções operacionais." />
            ) : (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {dailyStatus.map((item: any) => {
                  const hasAlteration = item.motorista?.hasAlterations || item.comandante?.hasAlterations;
                  const selectId = `viatura-${item.operationalFunctionId}`;
                  return (
                    <li key={item.operationalFunctionId} className={cn(giroPanel, "flex flex-col gap-4 p-5")}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate text-[17px] font-semibold">{item.name}</span>
                          <span className="truncate text-xs text-giro-muted">
                            {item.currentVehicle
                              ? `${item.currentVehicle.operationalPrefix} · ${item.currentVehicle.model} · ${item.currentVehicle.plate}`
                              : "Sem viatura vinculada"}
                          </span>
                        </div>
                        {hasAlteration && <StatusChip tone="accent">Divergência</StatusChip>}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={selectId}>Viatura vinculada</Label>
                        <SimpleSelect
                          id={selectId}
                          className={giroSelect}
                          options={[
                            { value: "", label: "Sem viatura vinculada" },
                            ...(vehicles || []).map((v) => ({
                              value: v._id,
                              label: `${v.operationalPrefix} (${v.plate})`,
                            })),
                          ]}
                          value={item.currentVehicle?._id || ""}
                          onChange={(e) => void handleAssignVehicle(item.operationalFunctionId, e.target.value)}
                        />
                      </div>

                      <RoleStatus label="Motorista" submission={item.motorista} onManageSei={handleOpenSeiModal} />
                      <RoleStatus label="Comandante" submission={item.comandante} onManageSei={handleOpenSeiModal} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {activeTab === "templates" && (
        <>
          <section aria-labelledby="modelo-selecao" className="flex flex-col gap-3.5">
            <SectionHeader
              id="modelo-selecao"
              title="Escolha o modelo"
              description="Selecione a função operacional e o papel no serviço para editar a lista de materiais."
            />
            <div className={cn(giroPanel, "grid grid-cols-1 gap-4 p-5 md:grid-cols-2")}>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="modelo-funcao">Função operacional</Label>
                <Combobox
                  items={functionOptions}
                  value={functionOptions.find((f) => f.value === selectedTemplateFunction) || null}
                  onValueChange={(f) =>
                    setSelectedTemplateFunction(f ? f.value : "")
                  }
                >
                  <ComboboxInput id="modelo-funcao" placeholder="Selecione a função" className={giroCombobox} />
                  <ComboboxContent className="giro-ui font-giro">
                    <ComboboxEmpty>Nenhuma função encontrada.</ComboboxEmpty>
                    <ComboboxList>
                      {(f) => (
                        <ComboboxItem key={f.value} value={f}>
                          {f.label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="modelo-papel">Papel no serviço</Label>
                <SimpleSelect
                  id="modelo-papel"
                  className={giroSelect}
                  placeholder="Selecione o papel"
                  options={[
                    { value: "motorista", label: "Motorista" },
                    { value: "comandante", label: "Comandante" },
                  ]}
                  value={selectedTemplateRole}
                  onChange={(e) => setSelectedTemplateRole(e.target.value as "motorista" | "comandante" | "")}
                />
              </div>
            </div>
          </section>

          {selectedTemplateFunction && selectedTemplateRole ? (
            <section aria-labelledby="modelo-conteudo" className="flex flex-col gap-3.5">
              <SectionHeader
                id="modelo-conteudo"
                title="Lista de materiais"
                description={
                  templateData?.editorName
                    ? `Atualizada por ${templateData.editorName} em ${new Date(templateData.updatedAt).toLocaleString("pt-BR")}.`
                    : "Materiais que devem constar nesta função para a conferência."
                }
              />
              <div className={cn(giroPanel, "p-5")}>
                {templateData === undefined ? (
                  <Loading text="Carregando modelo..." />
                ) : (
                  <ChecklistTemplateEditor initialValue={templateData?.content || ""} onSave={handleSaveTemplate} />
                )}
              </div>
            </section>
          ) : (
            <EmptyState
              title="Nenhum modelo selecionado"
              description="Escolha a função operacional e o papel para ver e editar a lista de materiais."
            />
          )}
        </>
      )}

      {activeTab === "functions" && (
        <section aria-labelledby="funcoes-titulo" className="flex flex-col gap-3.5">
          <SectionHeader
            id="funcoes-titulo"
            title="Funções operacionais"
            count={opFunctions?.length}
            description="Funções inativas não aparecem para os militares no checklist."
          />
          {opFunctions === undefined ? (
            <Loading text="Carregando funções..." />
          ) : opFunctions.length === 0 ? (
            <EmptyState
              title="Nenhuma função operacional"
              description="Cadastre a primeira função para liberar o checklist."
              action={
                <Button onClick={() => handleOpenFunctionModal()}>
                  <Plus />
                  Nova função
                </Button>
              }
            />
          ) : (
            <div role="table" aria-label="Funções operacionais" className="rounded-[20px] bg-giro-surface-2 p-1">
              <div role="rowgroup" className="hidden md:block">
                <div role="row" className="grid h-9 grid-cols-[minmax(160px,1fr)_minmax(0,2fr)_96px_80px] items-center gap-4 px-4 text-xs font-medium text-giro-muted">
                  <span role="columnheader">Função</span>
                  <span role="columnheader">Descrição</span>
                  <span role="columnheader">Situação</span>
                  <span role="columnheader" className="sr-only">Ações</span>
                </div>
              </div>
              <div role="rowgroup" className="overflow-hidden rounded-2xl bg-white">
                {opFunctions.map((func: any) => (
                  <div
                    role="row"
                    key={func._id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-giro-separator px-4 py-3 last:border-b-0 md:grid-cols-[minmax(160px,1fr)_minmax(0,2fr)_96px_80px]"
                  >
                    <span role="cell" className="truncate text-sm font-semibold">{func.name}</span>
                    <span role="cell" className="col-span-2 row-start-2 text-[13px] text-giro-muted md:col-span-1 md:row-start-auto md:truncate">
                      {func.description || "Sem descrição"}
                    </span>
                    <span role="cell" className="row-start-3 md:row-start-auto">
                      <StatusChip tone={func.active ? "success" : "neutral"}>{func.active ? "Ativa" : "Inativa"}</StatusChip>
                    </span>
                    <div role="cell" className="col-start-2 row-start-1 flex justify-end gap-1 md:col-start-auto md:row-start-auto">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="bg-giro-surface-2 hover:bg-giro-default"
                        onClick={() => handleOpenFunctionModal(func)}
                        aria-label={`Editar função ${func.name}`}
                        title="Editar função"
                      >
                        <IconEditar />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="bg-giro-surface-2 text-giro-accent hover:bg-giro-accent-soft"
                        onClick={() => setDeleteTarget({ id: func._id, name: func.name })}
                        aria-label={`Excluir função ${func.name}`}
                        title="Excluir função"
                      >
                        <IconExcluir />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <Dialog open={seiModalOpen} onOpenChange={setSeiModalOpen}>
        <DialogContent className={cn(giroDialog, "sm:max-w-md")}>
          <DialogHeader>
            <DialogTitle className={giroDialogTitle}>Processo SEI</DialogTitle>
            <DialogDescription className={giroDialogDescription}>
              Registre o número e o andamento da divergência encontrada.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={(e) => void handleSaveSeiDetails(e)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seiProcessNumber">Número do processo SEI</Label>
              <Input
                id="seiProcessNumber"
                placeholder="Ex: 202600005001234"
                value={seiFormData.seiProcessNumber}
                onChange={(e) => setSeiFormData((prev) => ({ ...prev, seiProcessNumber: e.target.value }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="seiStatus">Andamento</Label>
              <SimpleSelect
                id="seiStatus"
                className={giroSelect}
                options={[
                  { value: "pending", label: "Pendente (aguardando registro)" },
                  { value: "in_progress", label: "Em andamento (SGP)" },
                  { value: "resolved", label: "Resolvido (faltas sanadas)" },
                  { value: "no_action_needed", label: "Sem providências necessárias" },
                ]}
                value={seiFormData.seiStatus}
                onChange={(e) =>
                  setSeiFormData((prev) => ({ ...prev, seiStatus: e.target.value as typeof prev.seiStatus }))
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="adminNotes">Observações internas (SGP)</Label>
              <Textarea
                id="adminNotes"
                placeholder="Notas internas ou andamento da reposição de materiais"
                value={seiFormData.adminNotes}
                onChange={(e) => setSeiFormData((prev) => ({ ...prev, adminNotes: e.target.value }))}
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setSeiModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={functionModalOpen} onOpenChange={setFunctionModalOpen}>
        <DialogContent className={cn(giroDialog, "sm:max-w-md")}>
          <DialogHeader>
            <DialogTitle className={giroDialogTitle}>
              {editingFunction ? "Editar função operacional" : "Nova função operacional"}
            </DialogTitle>
            <DialogDescription className={giroDialogDescription}>
              {editingFunction ? "Altere os dados da função." : "Cadastre uma função para o checklist dos militares."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={(e) => void handleSaveFunction(e)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="funcName">
                Nome da função <span className="text-giro-accent">*</span>
              </Label>
              <Input
                id="funcName"
                placeholder="Ex: ASA-OCV, UR-8°BBM ORDINÁRIA"
                value={functionFormData.name}
                onChange={(e) => setFunctionFormData((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="funcDesc">Descrição</Label>
              <Textarea
                id="funcDesc"
                placeholder="Ex: Viatura de comando de área, atende ocorrências gerais"
                value={functionFormData.description}
                onChange={(e) => setFunctionFormData((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <label htmlFor="funcActive" className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-giro-surface-2 p-4">
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">Função ativa</span>
                <span className="text-xs text-giro-muted">Os militares podem escolher esta função no checklist.</span>
              </span>
              <input
                id="funcActive"
                type="checkbox"
                checked={functionFormData.active}
                onChange={(e) => setFunctionFormData((prev) => ({ ...prev, active: e.target.checked }))}
                className="size-5 shrink-0 cursor-pointer accent-giro-accent"
              />
            </label>

            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setFunctionModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className={cn(giroDialog, "sm:max-w-md")}>
          <DialogHeader>
            <DialogTitle className={giroDialogTitle}>Excluir função?</DialogTitle>
            <DialogDescription className={giroDialogDescription}>
              A função {deleteTarget?.name} e todos os modelos e checklists vinculados serão apagados. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={() => void handleConfirmDeleteFunction()} disabled={deleting}>
              {deleting ? "Excluindo..." : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
