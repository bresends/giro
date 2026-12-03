import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Loading } from "../components/common/Loading";
import { IssueList } from "../components/issues/IssueList";
import { ISSUE_SEVERITY_LABELS, ISSUE_STATUS_LABELS, type IssueSeverity, type IssueStatus } from "../components/issues/issueLabels";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconBusca, IconFiltrar } from "@/components/giro/icons";
import { EmptyState, PageContainer, PageHeader, SectionHeader } from "@/components/giro/page";

const ALL = "todos";

function FilterMenu<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: {
  label: string;
  allLabel: string;
  value: T | typeof ALL;
  options: Record<T, string>;
  onChange: (value: T | typeof ALL) => void;
}) {
  const active = value !== ALL;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={active ? "default" : "secondary"} className="px-3.5" aria-label={`Filtrar por ${label.toLowerCase()}`}>
          <IconFiltrar />
          {active ? options[value] : label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onChange(v as T | typeof ALL)}>
          <DropdownMenuRadioItem value={ALL}>{allLabel}</DropdownMenuRadioItem>
          {(Object.entries(options) as [T, string][]).map(([key, text]) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {text}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function IssuesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<IssueStatus | typeof ALL>(ALL);
  const [severity, setSeverity] = useState<IssueSeverity | typeof ALL>(ALL);

  const issues = useQuery(api.vehicleIssues.list, {
    status: status === ALL ? undefined : status,
    severity: severity === ALL ? undefined : severity,
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    if (!issues || !term) return issues;
    return issues.filter((issue) =>
      [issue.title, issue.description, issue.vehicle?.operationalPrefix, issue.vehicle?.plate]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(term),
    );
  }, [issues, search]);

  const hasFilters = search.trim() !== "" || status !== ALL || severity !== ALL;

  return (
    <PageContainer>
      <PageHeader
        title="Problemas"
        description="Defeitos e ocorrências relatados nas viaturas da frota."
        actions={
          <Button size="lg" asChild>
            <Link to="/issues/new"><Plus />Novo problema</Link>
          </Button>
        }
      />

      <section aria-labelledby="problemas-titulo" className="flex flex-col gap-3.5">
        <SectionHeader
          id="problemas-titulo"
          title="Problemas registrados"
          count={filtered?.length}
          actions={
            <>
              <label className="flex h-10 w-full min-w-0 items-center gap-2 rounded-xl bg-white px-3.5 focus-within:ring-[3px] focus-within:ring-giro-accent/25 md:w-[300px]">
                <IconBusca className="size-4 shrink-0 text-giro-muted" />
                <span className="sr-only">Buscar problemas</span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por título ou viatura"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-giro-muted"
                />
              </label>
              <FilterMenu label="Status" allLabel="Todos" value={status} options={ISSUE_STATUS_LABELS} onChange={setStatus} />
              <FilterMenu label="Gravidade" allLabel="Todas" value={severity} options={ISSUE_SEVERITY_LABELS} onChange={setSeverity} />
              {hasFilters && (
                <Button
                  variant="ghost"
                  className="px-3.5"
                  onClick={() => {
                    setSearch("");
                    setStatus(ALL);
                    setSeverity(ALL);
                  }}
                >
                  Limpar filtros
                </Button>
              )}
            </>
          }
        />

        {filtered === undefined ? (
          <Loading text="Carregando problemas..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={hasFilters ? "Nenhum problema encontrado" : "Nenhum problema registrado"}
            description={hasFilters ? "Ajuste a busca ou os filtros." : "Os problemas relatados nas viaturas aparecem aqui."}
          />
        ) : (
          <IssueList issues={filtered} />
        )}
      </section>
    </PageContainer>
  );
}
