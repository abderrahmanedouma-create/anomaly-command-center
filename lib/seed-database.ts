import {
  ActivityType as PrismaActivityType,
  AnomalyStatus as PrismaAnomalyStatus,
  AnomalyType as PrismaAnomalyType,
  PrismaClient,
  ResolutionType as PrismaResolutionType,
  Severity as PrismaSeverity
} from "@prisma/client";
import { demoSeedData } from "@/lib/demo-seed";

declare global {
  var anomalySeedReady: Promise<void> | undefined;
}

export async function ensureDemoSeedData(prisma: PrismaClient) {
  if (!global.anomalySeedReady) {
    global.anomalySeedReady = (async () => {
      const [orderCount, anomalyCount] = await prisma.$transaction([
        prisma.order.count(),
        prisma.anomaly.count()
      ]);

      if (orderCount > 0 || anomalyCount > 0) {
        return;
      }

      for (const entry of demoSeedData) {
        const order = await prisma.order.upsert({
          where: {
            externalOrderId: entry.order.externalOrderId
          },
          update: {},
          create: {
            externalOrderId: entry.order.externalOrderId,
            orderDate: new Date(entry.order.orderDate),
            customerName: entry.order.customerName,
            customerEmail: entry.order.customerEmail,
            shippingAddress: entry.order.shippingAddress,
            productName: entry.order.productName,
            productVariant: entry.order.productVariant,
            productSku: entry.order.productSku,
            orderValue: entry.order.orderValue,
            supplierName: entry.order.supplierName,
            waybillNumber: entry.order.waybillNumber
          }
        });

        const existingAnomaly = await prisma.anomaly.findFirst({
          where: {
            orderId: order.id
          }
        });

        if (existingAnomaly) {
          continue;
        }

        const anomaly = await prisma.anomaly.create({
          data: {
            orderId: order.id,
            type: PrismaAnomalyType[entry.anomaly.type],
            status: PrismaAnomalyStatus[entry.anomaly.status],
            severity: PrismaSeverity[entry.anomaly.severity],
            description: entry.anomaly.description,
            assignedTo: entry.anomaly.assignedTo,
            resolutionType: entry.anomaly.resolutionType
              ? PrismaResolutionType[entry.anomaly.resolutionType]
              : null,
            resolutionNotes: entry.anomaly.resolutionNotes ?? null,
            createdAt: new Date(entry.anomaly.createdAt),
            updatedAt: new Date(entry.anomaly.updatedAt),
            resolvedAt: entry.anomaly.resolvedAt ? new Date(entry.anomaly.resolvedAt) : null
          }
        });

        await prisma.activityLog.createMany({
          data: entry.activity.map((item) => ({
            anomalyId: anomaly.id,
            type: PrismaActivityType[item.type],
            content: item.content,
            author: item.author,
            createdAt: new Date(item.createdAt)
          }))
        });
      }
    })().catch((error) => {
      global.anomalySeedReady = undefined;
      throw error;
    });
  }

  await global.anomalySeedReady;
}
