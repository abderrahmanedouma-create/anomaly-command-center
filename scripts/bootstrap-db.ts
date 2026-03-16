import { PrismaClient } from "@prisma/client";
import { ensureDatabaseSchema } from "../lib/schema-setup";

const prisma = new PrismaClient();

async function main() {
  await ensureDatabaseSchema(prisma);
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
