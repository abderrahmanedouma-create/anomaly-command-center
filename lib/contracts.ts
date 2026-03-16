export const ANOMALY_TYPES = [
  "ALL",
  "SHIPPING_DELAY",
  "WRONG_ITEM",
  "QUALITY_DEFECT",
  "ERP_ERROR"
] as const;

export const ANOMALY_STATUSES = [
  "ALL",
  "DETECTED",
  "INVESTIGATING",
  "SUPPLIER_CONTACTED",
  "AWAITING_ACTION",
  "RESOLVED"
] as const;

export const SEVERITIES = ["ALL", "LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export const RESOLUTION_TYPES = [
  "RESHIPPED",
  "REFUNDED",
  "SUPPLIER_CREDIT",
  "NO_ACTION",
  "OTHER"
] as const;

export const ACTIVITY_TYPES = ["STATUS_CHANGE", "NOTE", "ASSIGNMENT", "RESOLUTION"] as const;

export type FilterableAnomalyType = (typeof ANOMALY_TYPES)[number];
export type FilterableAnomalyStatus = (typeof ANOMALY_STATUSES)[number];
export type FilterableSeverity = (typeof SEVERITIES)[number];
export type AnomalyType = Exclude<FilterableAnomalyType, "ALL">;
export type AnomalyStatus = Exclude<FilterableAnomalyStatus, "ALL">;
export type Severity = Exclude<FilterableSeverity, "ALL">;
export type ResolutionType = (typeof RESOLUTION_TYPES)[number];
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export type SortOption = "days_overdue" | "order_value" | "newest";

export type OrderRecord = {
  id: string;
  externalOrderId: string;
  orderDate: string;
  customerName: string;
  customerEmail: string | null;
  shippingAddress: string | null;
  productName: string;
  productVariant: string | null;
  productSku: string | null;
  orderValue: number | null;
  supplierName: string;
  waybillNumber: string | null;
  createdAt: string;
};

export type AnomalyRecord = {
  id: string;
  orderId: string;
  type: AnomalyType;
  status: AnomalyStatus;
  severity: Severity;
  description: string | null;
  assignedTo: string | null;
  resolutionType: ResolutionType | null;
  resolutionNotes: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  daysOverdue: number;
  order: OrderRecord;
};

export type ActivityRecord = {
  id: string;
  anomalyId: string;
  type: ActivityType;
  content: string;
  author: string;
  createdAt: string;
};

export type AnomalyMetrics = {
  totalActive: number;
  criticalCount: number;
  revenueAtRisk: number;
  unassignedCount: number;
};

export type AnomalyListPayload = {
  data: AnomalyRecord[];
  metrics: AnomalyMetrics;
};

export const TYPE_LABELS: Record<AnomalyType, string> = {
  SHIPPING_DELAY: "Shipping delay",
  WRONG_ITEM: "Wrong item",
  QUALITY_DEFECT: "Quality defect",
  ERP_ERROR: "ERP error"
};

export const STATUS_LABELS: Record<AnomalyStatus, string> = {
  DETECTED: "Detected",
  INVESTIGATING: "Investigating",
  SUPPLIER_CONTACTED: "Supplier contacted",
  AWAITING_ACTION: "Awaiting action",
  RESOLVED: "Resolved"
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical"
};

export const RESOLUTION_LABELS: Record<ResolutionType, string> = {
  RESHIPPED: "Reshipped",
  REFUNDED: "Refunded",
  SUPPLIER_CREDIT: "Supplier credit",
  NO_ACTION: "No action",
  OTHER: "Other"
};

export const STATUS_FLOW: AnomalyStatus[] = [
  "DETECTED",
  "INVESTIGATING",
  "SUPPLIER_CONTACTED",
  "AWAITING_ACTION",
  "RESOLVED"
];

export const SEVERITY_FLOW: Severity[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export const SEVERITY_PRIORITY: Record<Severity, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1
};

export const DEFAULT_ASSIGNEES = ["Amina", "Leo", "Chen", "Iris", "Omar"] as const;
