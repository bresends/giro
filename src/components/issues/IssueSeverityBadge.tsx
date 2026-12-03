import { cn } from "@/lib/utils";
import { ISSUE_SEVERITY_LABELS, type IssueSeverity } from "./issueLabels";

const STYLES: Record<IssueSeverity, string> = {
  low: "bg-giro-neutral text-giro-neutral-foreground",
  medium: "bg-giro-warning-soft text-giro-warning-soft-foreground",
  high: "bg-giro-warning text-giro-warning-foreground",
  critical: "bg-giro-accent text-white",
};

export function IssueSeverityBadge({ severity }: { severity: IssueSeverity }) {
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap", STYLES[severity])}>
      {ISSUE_SEVERITY_LABELS[severity]}
    </span>
  );
}
