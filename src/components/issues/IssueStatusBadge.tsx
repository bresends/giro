import { cn } from "@/lib/utils";
import { ISSUE_STATUS_LABELS, type IssueStatus } from "./issueLabels";

const STYLES: Record<IssueStatus, string> = {
  open: "bg-giro-accent-soft text-giro-accent-soft-foreground",
  in_progress: "bg-giro-warning-soft text-giro-warning-soft-foreground",
  resolved: "bg-giro-success-soft text-giro-success-soft-foreground",
  closed: "bg-giro-neutral text-giro-neutral-foreground",
};

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap", STYLES[status])}>
      {ISSUE_STATUS_LABELS[status]}
    </span>
  );
}
