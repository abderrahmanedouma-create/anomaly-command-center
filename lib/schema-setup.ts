import type { PrismaClient } from "@prisma/client";

declare global {
  var anomalySchemaReady: Promise<void> | undefined;
}

const schemaStatements = [
  `
  DO $$
  BEGIN
    CREATE TYPE "AnomalyType" AS ENUM ('SHIPPING_DELAY', 'WRONG_ITEM', 'QUALITY_DEFECT', 'ERP_ERROR');
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END
  $$;
  `,
  `
  DO $$
  BEGIN
    CREATE TYPE "AnomalyStatus" AS ENUM ('DETECTED', 'INVESTIGATING', 'SUPPLIER_CONTACTED', 'AWAITING_ACTION', 'RESOLVED');
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END
  $$;
  `,
  `
  DO $$
  BEGIN
    CREATE TYPE "Severity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END
  $$;
  `,
  `
  DO $$
  BEGIN
    CREATE TYPE "ResolutionType" AS ENUM ('RESHIPPED', 'REFUNDED', 'SUPPLIER_CREDIT', 'NO_ACTION', 'OTHER');
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END
  $$;
  `,
  `
  DO $$
  BEGIN
    CREATE TYPE "ActivityType" AS ENUM ('STATUS_CHANGE', 'NOTE', 'ASSIGNMENT', 'RESOLUTION');
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END
  $$;
  `,
  `
  CREATE TABLE IF NOT EXISTS "orders" (
    "id" TEXT NOT NULL,
    "external_order_id" TEXT NOT NULL,
    "order_date" TIMESTAMP(3) NOT NULL,
    "customer_name" TEXT NOT NULL,
    "customer_email" TEXT,
    "shipping_address" TEXT,
    "product_name" TEXT NOT NULL,
    "product_variant" TEXT,
    "product_sku" TEXT,
    "order_value" DECIMAL(10,2),
    "supplier_name" TEXT NOT NULL,
    "waybill_number" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS "anomalies" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "type" "AnomalyType" NOT NULL DEFAULT 'ERP_ERROR',
    "status" "AnomalyStatus" NOT NULL DEFAULT 'DETECTED',
    "severity" "Severity" NOT NULL DEFAULT 'MEDIUM',
    "description" TEXT,
    "assigned_to" TEXT,
    "resolution_type" "ResolutionType",
    "resolution_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),
    CONSTRAINT "anomalies_pkey" PRIMARY KEY ("id")
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS "activity_logs" (
    "id" TEXT NOT NULL,
    "anomaly_id" TEXT NOT NULL,
    "type" "ActivityType" NOT NULL DEFAULT 'NOTE',
    "content" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "activity_logs_pkey" PRIMARY KEY ("id")
  );
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "type" "AnomalyType" NOT NULL DEFAULT 'ERP_ERROR';
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "status" "AnomalyStatus" NOT NULL DEFAULT 'DETECTED';
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "severity" "Severity" NOT NULL DEFAULT 'MEDIUM';
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "description" TEXT;
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "assigned_to" TEXT;
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "resolution_type" "ResolutionType";
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "resolution_notes" TEXT;
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
  `,
  `
  ALTER TABLE "anomalies" ADD COLUMN IF NOT EXISTS "resolved_at" TIMESTAMP(3);
  `,
  `
  ALTER TABLE "activity_logs" ADD COLUMN IF NOT EXISTS "type" "ActivityType" NOT NULL DEFAULT 'NOTE';
  `,
  `
  ALTER TABLE "activity_logs" ADD COLUMN IF NOT EXISTS "content" TEXT NOT NULL DEFAULT '';
  `,
  `
  ALTER TABLE "activity_logs" ADD COLUMN IF NOT EXISTS "author" TEXT NOT NULL DEFAULT 'System';
  `,
  `
  ALTER TABLE "activity_logs" ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
  `,
  `
  CREATE UNIQUE INDEX IF NOT EXISTS "orders_external_order_id_key" ON "orders" ("external_order_id");
  `,
  `
  CREATE INDEX IF NOT EXISTS "anomalies_status_idx" ON "anomalies" ("status");
  `,
  `
  CREATE INDEX IF NOT EXISTS "anomalies_severity_idx" ON "anomalies" ("severity");
  `,
  `
  CREATE INDEX IF NOT EXISTS "anomalies_type_idx" ON "anomalies" ("type");
  `,
  `
  CREATE INDEX IF NOT EXISTS "activity_logs_anomaly_id_created_at_idx" ON "activity_logs" ("anomaly_id", "created_at");
  `,
  `
  DO $$
  BEGIN
    IF EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'anomalies'
        AND column_name = 'order_id'
    ) AND NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conname = 'anomalies_order_id_fkey'
    ) THEN
      ALTER TABLE "anomalies"
        ADD CONSTRAINT "anomalies_order_id_fkey"
        FOREIGN KEY ("order_id") REFERENCES "orders" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE;
    END IF;
  END
  $$;
  `,
  `
  DO $$
  BEGIN
    IF EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'activity_logs'
        AND column_name = 'anomaly_id'
    ) AND NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conname = 'activity_logs_anomaly_id_fkey'
    ) THEN
      ALTER TABLE "activity_logs"
        ADD CONSTRAINT "activity_logs_anomaly_id_fkey"
        FOREIGN KEY ("anomaly_id") REFERENCES "anomalies" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE;
    END IF;
  END
  $$;
  `
] as const;

export async function ensureDatabaseSchema(prisma: PrismaClient) {
  if (!global.anomalySchemaReady) {
    global.anomalySchemaReady = (async () => {
      for (const statement of schemaStatements) {
        await prisma.$executeRawUnsafe(statement);
      }
    })().catch((error) => {
      global.anomalySchemaReady = undefined;
      throw error;
    });
  }

  await global.anomalySchemaReady;
}

