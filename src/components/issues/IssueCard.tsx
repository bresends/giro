import { Link } from "react-router-dom";
import { formatDayMonth } from "@/lib/giro";
import { IssueStatusBadge } from "./IssueStatusBadge";
import { IssueSeverityBadge } from "./IssueSeverityBadge";
import type { IssueSeverity, IssueStatus } from "./issueLabels";
import { Id } from "../../../convex/_generated/dataModel";

export interface IssueSummary {
  _id: Id<"vehicleIssues">;
  title: string;
  description: string;
  severity: IssueSeverity;
  status: IssueStatus;
  reportedDate: number;
  vehicle: {
    _id: Id<"vehicles">;
    operationalPrefix: string;
    plate: string;
  } | null;
}

/** Card do problema no celular, no formato dos cards de viatura. */
export function IssueCard({ issue }: { issue: IssueSummary }) {
  return (
    <Link
      to={`/issues/${issue._id}`}
      className="flex flex-col gap-3 rounded-[20px] bg-white p-5 transition-colors hover:bg-giro-surface-2 focus-visible:outline-2 focus-visible:outline-giro-accent"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[15px] font-semibold">{issue.title}</span>
          <span className="text-xs text-giro-muted">
            {issue.vehicle ? `${issue.vehicle.operationalPrefix} · ${issue.vehicle.plate} · ` : ""}
            reportado em {formatDayMonth(issue.reportedDate)}
          </span>
        </div>
      </div>
      <p className="line-clamp-2 text-[13px] text-giro-muted">{issue.description}</p>
      <div className="flex flex-wrap gap-1.5">
        <IssueSeverityBadge severity={issue.severity} />
        <IssueStatusBadge status={issue.status} />
      </div>
    </Link>
  );
}
