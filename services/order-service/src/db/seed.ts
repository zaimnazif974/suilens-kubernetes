import { sql } from "drizzle-orm";
import { db } from "./index";
import { orders } from "./schema";

const seedOrders = [
  {
    customerName: "System Seeder",
    customerEmail: "seed.order@suilens.local",
    lensId: "00000000-0000-0000-0000-000000000001",
    lensSnapshot: {
      modelName: "Seed Lens",
      manufacturerName: "Seeder",
      dayPrice: "100000.00",
    },
    startDate: new Date("2026-01-01"),
    endDate: new Date("2026-01-03"),
    totalPrice: "200000.00",
    status: "confirmed",
  },
];

async function seed() {
  const existing = await db
    .select({ count: sql<number>`count(*)` })
    .from(orders);
  const rowCount = Number(existing[0]?.count ?? 0);

  if (rowCount > 0) {
    console.log(`Order seed skipped: ${rowCount} order records already exist.`);
    process.exit(0);
  }

  console.log("Seeding orders...");
  await db.insert(orders).values(seedOrders);
  console.log(`Seeded ${seedOrders.length} order record.`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
