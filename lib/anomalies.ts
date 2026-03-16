import {
  ActivityType as PrismaActivityType,
  AnomalyStatus as PrismaAnomalyStatus,
  AnomalyType as PrismaAnomalyType,
  ResolutionType as PrismaResolutionType,
  Severity as PrismaSeverity,
  type Prisma
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { ensureDemoSeedData } from "@/lib/seed-database";
import { ensureDatabaseSchema } from "@/lib/schema-setup";
import {
  SEVERITY_PRIORITY,
  STATUS_LABELS,
  TYPE_LABELS,
  type ActivityRecord,
  type AnomalyMetrics,
  type AnomalyRecord,
  type AnomalyStatus,
  type AnomalyType,
  type ResolutionType,
  type Severity,
  type SortOption
} from "@/lib/contracts";
import { calculateDaysOverdue } from "@/lib/utils";

type AnomalyWithOrder = Prisma.AnomalyGetPayload<{
  include: {
    order: true;
  };
}>;

type CreateAnomalyInput = {
  externalOrderId: string;
  customerName: string;
  productName: string;
  productVariant?: string | null;
  supplierName: string;
  orderValue?: number | null;
  description?: string | null;
  type: AnomalyType;
  severity: Severity;
  author?: string;
};

type UpdateAnomalyInput = {
  status?: AnomalyStatus;
  severity?: Severity;
  assignedTo?: string | null;
  author?: string;
};

type ResolveAnomalyInput = {
  resolutionType: ResolutionType;
  notes?: string | null;
  author?: string;
};

type ListAnomaliesInput = {
  type?: AnomalyType | null;
  status?: AnomalyStatus | null;
  severity?: Severity | null;
  search?: string | null;
  sort?: SortOption;
};

const toPrismaType = (value: AnomalyType) => PrismaAnomalyType[value];
const toPrismaStatus = (value: AnomalyStatus) => PrismaAnomalyStatus[value];
const toPrismaSeverity = (value: Severity) => PrismaSeverity[value];
const toPrismaResolutionType = (value: ResolutionType) => PrismaResolutionType[value];

const serializeAnomaly = (anomaly: AnomalyWithOrder): AnomalyRecord => ({
  id: anomaly.id,
  orderId: anomaly.orderId,
  type: anomaly.type,
  status: anomaly.status,
  severity: anomaly.severity,
  description: anomaly.description,
  assignedTo: anomaly.assignedTo,
  resolutionType: anomaly.resolutionType,
  resolutionNotes: anomaly.resolutionNotes,
  createdAt: anomaly.createdAt.toISOString(),
  updatedAt: anomaly.updatedAt.toISOString(),
  resolvedAt: anomaly.resolvedAt?.toISOString() ?? null,
  daysOverdue: calculateDaysOverdue(anomaly.createdAt),
  order: {
    id: anomaly.order.id,
    externalOrderId: anomaly.order.externalOrderId,
    orderDate: anomaly.order.orderDate.toISOString(),
    customerName: anomaly.order.customerName,
    customerEmail: anomaly.order.customerEmail,
    shippingAddress: anomaly.order.shippingAddress,
    productName: anomaly.order.productName,
    productVariant: anomaly.order.productVariant,
    productSku: anomaly.order.productSku,
    orderValue: anomaly.order.orderValue ? Number(anomaly.order.orderValue) : null,
    supplierName: anomaly.order.supplierName,
    waybillNumber: anomaly.order.waybillNumber,
    createdAt: anomaly.order.createdAt.toISOString()
  }
});

const serializeActivity = (
  item: {
    id: string;
    anomalyId: string;
    type: PrismaActivityType;
    content: string;
    author: string;
    createdAt: Date;
  }
): ActivityRecord => ({
  id: item.id,
  anomalyId: item.anomalyId,
  type: item.type,
  content: item.content,
  author: item.author,
  createdAt: item.createdAt.toISOString()
});

const buildWhere = ({ type, status, severity, search }: ListAnomaliesInput): Prisma.AnomalyWhereInput => {
  const where: Prisma.AnomalyWhereInput = {};

  if (type) {
    where.type = toPrismaType(type);
  }

  if (status) {
    where.status = toPrismaStatus(status);
  }

  if (severity) {
    where.severity = toPrismaSeverity(severity);
  }

  if (search?.trim()) {
    const term = search.trim();
    where.OR = [
      { order: { is: { externalOrderId: { contains: term, mode: "insensitive" } } } },
      { order: { is: { customerName: { contains: term, mode: "insensitive" } } } },
      { order: { is: { productName: { contains: term, mode: "insensitive" } } } },
      { order: { is: { supplierName: { contains: term, mode: "insensitive" } } } }
    ];
  }

  return where;
};

const sortAnomalies = (items: AnomalyRecord[], sort: SortOption) => {
  const cloned = [...items];

  if (sort === "order_value") {
    return cloned.sort((left, right) => (right.order.orderValue ?? 0) - (left.order.orderValue ?? 0));
  }

  if (sort === "newest") {
    return cloned.sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
  }

  return cloned.sort((left, right) => {
    const overdueDiff = right.daysOverdue - left.daysOverdue;
    if (overdueDiff !== 0) {
      return overdueDiff;
    }

    return SEVERITY_PRIORITY[right.severity] - SEVERITY_PRIORITY[left.severity];
  });
};

export const listAnomalies = async (input: ListAnomaliesInput = {}) => {
  await ensureDatabaseSchema(prisma);
  await ensureDemoSeedData(prisma);

  const [anomalies, activeAnomalies] = await prisma.$transaction([
    prisma.anomaly.findMany({
      where: buildWhere(input),
      include: {
        order: true
      }
    }),
    prisma.anomaly.findMany({
      where: {
        status: {
          not: PrismaAnomalyStatus.RESOLVED
        }
      },
      include: {
        order: {
          select: {
            orderValue: true
          }
        }
      }
    })
  ]);

  const serialized = sortAnomalies(anomalies.map(serializeAnomaly), input.sort ?? "days_overdue");

  const metrics: AnomalyMetrics = {
    totalActive: activeAnomalies.length,
    criticalCount: activeAnomalies.filter((item) => item.severity === PrismaSeverity.CRITICAL).length,
    revenueAtRisk: Number(
      activeAnomalies
        .reduce((sum, item) => sum + (item.order.orderValue ? Number(item.order.orderValue) : 0), 0)
        .toFixed(2)
    ),
    unassignedCount: activeAnomalies.filter((item) => !item.assignedTo?.trim()).length
  };

  return {
    data: serialized,
    metrics
  };
};

export const getAnomalyActivity = async (anomalyId: string) => {
  await ensureDatabaseSchema(prisma);

  const activity = await prisma.activityLog.findMany({
    where: {
      anomalyId
    },
    orderBy: {
      createdAt: "asc"
    }
  });

  return activity.map(serializeActivity);
};

export const createAnomaly = async (input: CreateAnomalyInput) => {
  await ensureDatabaseSchema(prisma);

  const author = input.author?.trim() || "System";
  const anomaly = await prisma.$transaction(async (tx) => {
    const order = await tx.order.upsert({
      where: {
        externalOrderId: input.externalOrderId
      },
      update: {
        customerName: input.customerName,
        productName: input.productName,
        productVariant: input.productVariant ?? null,
        supplierName: input.supplierName,
        orderValue: input.orderValue ?? null
      },
      create: {
        externalOrderId: input.externalOrderId,
        orderDate: new Date(),
        customerName: input.customerName,
        productName: input.productName,
        productVariant: input.productVariant ?? null,
        supplierName: input.supplierName,
        orderValue: input.orderValue ?? null
      }
    });

    const created = await tx.anomaly.create({
      data: {
        orderId: order.id,
        type: toPrismaType(input.type),
        severity: toPrismaSeverity(input.severity),
        description: input.description?.trim() || null
      },
      include: {
        order: true
      }
    });

    await tx.activityLog.create({
      data: {
        anomalyId: created.id,
        type: PrismaActivityType.STATUS_CHANGE,
        content: `Anomaly created in ${STATUS_LABELS[created.status]}.`,
        author
      }
    });

    await tx.activityLog.create({
      data: {
        anomalyId: created.id,
        type: PrismaActivityType.NOTE,
        content: `${TYPE_LABELS[created.type]} flagged at ${created.severity.toLowerCase()} severity.`,
        author
      }
    });

    return created;
  });

  return serializeAnomaly(anomaly);
};

export const updateAnomaly = async (anomalyId: string, input: UpdateAnomalyInput) => {
  await ensureDatabaseSchema(prisma);

  const author = input.author?.trim() || "System";
  const existing = await prisma.anomaly.findUnique({
    where: {
      id: anomalyId
    },
    include: {
      order: true
    }
  });

  if (!existing) {
    throw new Error("Anomaly not found");
  }

  const logs: Array<Prisma.ActivityLogUncheckedCreateInput> = [];
  const data: Prisma.AnomalyUpdateInput = {};

  if (input.status && input.status !== existing.status) {
    data.status = toPrismaStatus(input.status);
    data.resolvedAt = input.status === "RESOLVED" ? new Date() : null;
    logs.push({
      anomalyId,
      type: PrismaActivityType.STATUS_CHANGE,
      content: `Status changed from ${STATUS_LABELS[existing.status]} to ${STATUS_LABELS[input.status]}.`,
      author
    });
  }

  if (typeof input.assignedTo !== "undefined" && (input.assignedTo || null) !== existing.assignedTo) {
    data.assignedTo = input.assignedTo?.trim() || null;
    logs.push({
      anomalyId,
      type: PrismaActivityType.ASSIGNMENT,
      content: input.assignedTo?.trim()
        ? `Assigned to ${input.assignedTo.trim()}.`
        : `Assignment cleared${existing.assignedTo ? ` from ${existing.assignedTo}` : ""}.`,
      author
    });
  }

  if (input.severity && input.severity !== existing.severity) {
    data.severity = toPrismaSeverity(input.severity);
    logs.push({
      anomalyId,
      type: PrismaActivityType.NOTE,
      content: `Severity changed from ${existing.severity.toLowerCase()} to ${input.severity.toLowerCase()}.`,
      author
    });
  }

  if (Object.keys(data).length === 0) {
    return serializeAnomaly(existing);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const anomaly = await tx.anomaly.update({
      where: {
        id: anomalyId
      },
      data,
      include: {
        order: true
      }
    });

    if (logs.length > 0) {
      await tx.activityLog.createMany({
        data: logs
      });
    }

    return anomaly;
  });

  return serializeAnomaly(updated);
};

export const resolveAnomaly = async (anomalyId: string, input: ResolveAnomalyInput) => {
  await ensureDatabaseSchema(prisma);

  const author = input.author?.trim() || "System";
  const existing = await prisma.anomaly.findUnique({
    where: {
      id: anomalyId
    },
    include: {
      order: true
    }
  });

  if (!existing) {
    throw new Error("Anomaly not found");
  }

  const resolved = await prisma.$transaction(async (tx) => {
    const anomaly = await tx.anomaly.update({
      where: {
        id: anomalyId
      },
      data: {
        status: PrismaAnomalyStatus.RESOLVED,
        resolvedAt: new Date(),
        resolutionType: toPrismaResolutionType(input.resolutionType),
        resolutionNotes: input.notes?.trim() || null
      },
      include: {
        order: true
      }
    });

    if (existing.status !== PrismaAnomalyStatus.RESOLVED) {
      await tx.activityLog.create({
        data: {
          anomalyId,
          type: PrismaActivityType.STATUS_CHANGE,
          content: `Status changed from ${STATUS_LABELS[existing.status]} to ${STATUS_LABELS.RESOLVED}.`,
          author
        }
      });
    }

    await tx.activityLog.create({
      data: {
        anomalyId,
        type: PrismaActivityType.RESOLUTION,
        content: `${input.resolutionType === "NO_ACTION" ? "Closed with no action" : `Resolved via ${input.resolutionType.toLowerCase().replace("_", " ")}`}${input.notes?.trim() ? `: ${input.notes.trim()}` : "."}`,
        author
      }
    });

    return anomaly;
  });

  return serializeAnomaly(resolved);
};

export const addActivityNote = async (anomalyId: string, content: string, author?: string) => {
  await ensureDatabaseSchema(prisma);

  const note = await prisma.activityLog.create({
    data: {
      anomalyId,
      type: PrismaActivityType.NOTE,
      content,
      author: author?.trim() || "System"
    }
  });

  return serializeActivity(note);
};
