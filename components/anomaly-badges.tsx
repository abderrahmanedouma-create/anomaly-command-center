import {
  SEVERITY_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  type AnomalyStatus,
  type AnomalyType,
  type Severity
} from "@/lib/contracts";
import {
  SEVERITY_DOT_STYLES,
  SEVERITY_TEXT_STYLES,
  STATUS_BADGE_STYLES,
  TYPE_ICON_STYLES
} from "@/lib/presentation";
import { cn } from "@/lib/utils";
import { TypeIcon } from "@/components/type-icon";

export function SeverityDot({ severity }: { severity: Severity }) {
  return <span className={cn("inline-block h-2.5 w-2.5 rounded-full", SEVERITY_DOT_STYLES[severity])} />;
}

export function StatusBadge({ status }: { status: AnomalyStatus }) {
  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium", STATUS_BADGE_STYLES[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function TypeBadge({ type }: { type: AnomalyType }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px] font-medium text-ink">
      <TypeIcon type={type} className={TYPE_ICON_STYLES[type]} />
      {TYPE_LABELS[type]}
    </span>
  );
}

export function SeverityText({ severity, className }: { severity: Severity; className?: string }) {
  return <span className={cn("font-medium", SEVERITY_TEXT_STYLES[severity], className)}>{SEVERITY_LABELS[severity]}</span>;
}

