import { STATUS_LABELS, TYPE_LABELS, type AnomalyStatus, type AnomalyType, type Severity } from "@/lib/contracts";

export const STATUS_BADGE_STYLES: Record<AnomalyStatus, string> = {
  DETECTED: "border-red-200 bg-red-50 text-red-700",
  INVESTIGATING: "border-amber-200 bg-amber-50 text-amber-700",
  SUPPLIER_CONTACTED: "border-cyan-200 bg-cyan-50 text-cyan-700",
  AWAITING_ACTION: "border-violet-200 bg-violet-50 text-violet-700",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-700"
};

export const STATUS_COLUMN_STYLES: Record<AnomalyStatus, string> = {
  DETECTED: "border-red-200 bg-red-50/80 text-red-700",
  INVESTIGATING: "border-amber-200 bg-amber-50/80 text-amber-700",
  SUPPLIER_CONTACTED: "border-cyan-200 bg-cyan-50/80 text-cyan-700",
  AWAITING_ACTION: "border-violet-200 bg-violet-50/80 text-violet-700",
  RESOLVED: "border-emerald-200 bg-emerald-50/80 text-emerald-700"
};

export const SEVERITY_DOT_STYLES: Record<Severity, string> = {
  LOW: "bg-stone-400",
  MEDIUM: "bg-amber-500",
  HIGH: "bg-orange-500",
  CRITICAL: "bg-red-600"
};

export const SEVERITY_TEXT_STYLES: Record<Severity, string> = {
  LOW: "text-stone-500",
  MEDIUM: "text-amber-600",
  HIGH: "text-orange-600",
  CRITICAL: "text-red-600"
};

export const TYPE_ICON_STYLES: Record<AnomalyType, string> = {
  SHIPPING_DELAY: "border-red-100 bg-red-50 text-red-700",
  WRONG_ITEM: "border-blue-100 bg-blue-50 text-blue-700",
  QUALITY_DEFECT: "border-amber-100 bg-amber-50 text-amber-700",
  ERP_ERROR: "border-stone-200 bg-stone-50 text-stone-700"
};

export const SORT_LABELS = {
  days_overdue: "Days overdue",
  order_value: "Order value",
  newest: "Newest first"
} as const;

export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value: value as AnomalyStatus,
  label
}));

export const TYPE_OPTIONS = Object.entries(TYPE_LABELS).map(([value, label]) => ({
  value: value as AnomalyType,
  label
}));

