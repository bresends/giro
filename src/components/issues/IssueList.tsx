import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { formatDayMonth } from "@/lib/giro";
import { cn } from "@/lib/utils";
import { IssueCard, type IssueSummary } from "./IssueCard";
import { IssueSeverityBadge } from "./IssueSeverityBadge";
import { IssueStatusBadge } from "./IssueStatusBadge";

const COLUMNS =
  "grid items-center gap-4 px-4 grid-cols-[88px_110px_minmax(0,1fr)_96px_120px_24px]";

/** Problemas em tabela no desktop (formato das "Últimas saídas") e em cards no celular. */
export function IssueList({ issues }: { issues: IssueSummary[] }) {
  return (
    <>
      <div role="table" aria-label="Problemas" className="hidden rounded-[20px] bg-giro-surface-2 p-1 lg:block">
        <div role="rowgroup">
          <div role="row" className={cn(COLUMNS, "h-9 text-xs font-medium text-giro-muted")}>
            <span role="columnheader">Reportado</span>
            <span role="columnheader">Viatura</span>
            <span role="columnheader">Problema</span>
            <span role="columnheader">Gravidade</span>
            <span role="columnheader">Status</span>
            <span role="columnheader" className="sr-only">Abrir</span>
          </div>
        </div>
        <div role="rowgroup" className="overflow-hidden rounded-2xl bg-white">
          {issues.map((issue) => (
            <div
              role="row"
              key={issue._id}
              className={cn(COLUMNS, "relative border-b border-giro-separator py-3 transition-colors last:border-b-0 hover:bg-giro-surface-2")}
            >
              <span role="cell" className="text-sm font-medium tabular-nums">{formatDayMonth(issue.reportedDate)}</span>
              <div role="cell" className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-semibold">{issue.vehicle?.operationalPrefix ?? "—"}</span>
                {issue.vehicle && <span className="truncate text-xs text-giro-muted">{issue.vehicle.plate}</span>}
              </div>
              <div role="cell" className="flex min-w-0 flex-col gap-0.5">
                <Link
                  to={`/issues/${issue._id}`}
                  className="truncate text-sm font-medium after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:rounded-xl after:focus-visible:outline-2 after:focus-visible:outline-giro-accent"
                >
                  {issue.title}
                </Link>
                <span className="truncate text-xs text-giro-muted">{issue.description}</span>
              </div>
              <span role="cell"><IssueSeverityBadge severity={issue.severity} /></span>
              <span role="cell"><IssueStatusBadge status={issue.status} /></span>
              <span role="cell" aria-hidden="true" className="text-giro-muted"><ChevronRight className="size-4" /></span>
            </div>
          ))}
        </div>
      </div>

      <ul className="flex flex-col gap-3 lg:hidden">
        {issues.map((issue) => (
          <li key={issue._id}>
            <IssueCard issue={issue} />
          </li>
        ))}
      </ul>
    </>
  );
}
