import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const statements = [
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
    "type" "AnomalyType" NOT NULL,
    "status" "AnomalyStatus" NOT NULL DEFAULT 'DETECTED',
    "severity" "Severity" NOT NULL,
    "description" TEXT,
    "assigned_to" TEXT,
    "resolution_type" "ResolutionType",
    "resolution_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),
    CONSTRAINT "anomalies_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "anomalies_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS "activity_logs" (
    "id" TEXT NOT NULL,
    "anomaly_id" TEXT NOT NULL,
    "type" "ActivityType" NOT NULL,
    "content" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "activity_logs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "activity_logs_anomaly_id_fkey" FOREIGN KEY ("anomaly_id") REFERENCES "anomalies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  );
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
  `
];

async function main() {
  for (const statement of statements) {
    await prisma.$executeRawUnsafe(statement);
  }

  console.log("Database schema initialized.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
