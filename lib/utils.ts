import {
  ANOMALY_STATUSES,
  ANOMALY_TYPES,
  SEVERITIES,
  STATUS_FLOW,
  SEVERITY_FLOW,
  type ActivityRecord,
  type AnomalyRecord,
  type AnomalyStatus,
  type AnomalyType,
  type ResolutionType,
  type Severity
} from "@/lib/contracts";

export const cn = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(" ");

export const formatCurrency = (value: number | null) => {
  if (value === null || Number.isNaN(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);
};

export const formatDateTime = (value: string | null) => {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
};

export const calculateDaysOverdue = (createdAt: Date | string) => {
  const base = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  const elapsed = Date.now() - base.getTime();
  return Math.max(0, Math.floor(elapsed / (1000 * 60 * 60 * 24)));
};

export const isValidAnomalyType = (value: string): value is AnomalyType =>
  ANOMALY_TYPES.includes(value as (typeof ANOMALY_TYPES)[number]) && value !== "ALL";

export const isValidStatus = (value: string): value is AnomalyStatus =>
  ANOMALY_STATUSES.includes(value as (typeof ANOMALY_STATUSES)[number]) && value !== "ALL";

export const isValidSeverity = (value: string): value is Severity =>
  SEVERITIES.includes(value as (typeof SEVERITIES)[number]) && value !== "ALL";

export const isValidResolution = (value: string): value is ResolutionType =>
  ["RESHIPPED", "REFUNDED", "SUPPLIER_CREDIT", "NO_ACTION", "OTHER"].includes(value);

export const getNextStatus = (status: AnomalyStatus) => {
  const index = STATUS_FLOW.indexOf(status);
  return STATUS_FLOW[Math.min(index + 1, STATUS_FLOW.length - 1)];
};

export const getEscalatedSeverity = (severity: Severity) => {
  const index = SEVERITY_FLOW.indexOf(severity);
  return SEVERITY_FLOW[Math.min(index + 1, SEVERITY_FLOW.length - 1)];
};

export const getUniqueAssignees = (items: AnomalyRecord[]) =>
  Array.from(
    new Set(
      items
        .map((item) => item.assignedTo)
        .filter((value): value is string => Boolean(value && value.trim()))
    )
  );

export const sortActivityChronologically = (items: ActivityRecord[]) =>
  [...items].sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime());

