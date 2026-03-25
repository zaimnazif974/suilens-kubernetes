import { sql } from "drizzle-orm";
import { db } from "./index";
import { notifications } from "./schema";

const seedNotifications = [
  {
    orderId: "00000000-0000-0000-0000-000000000001",
    type: "seed",
    recipient: "seed.notification@suilens.local",
    message: "Initial seeded notification record.",
  },
];

async function seed() {
  const existing = await db
    .select({ count: sql<number>`count(*)` })
    .from(notifications);
  const rowCount = Number(existing[0]?.count ?? 0);

  if (rowCount > 0) {
    console.log(
      `Notification seed skipped: ${rowCount} notification records already exist.`,
    );
    process.exit(0);
  }

  console.log("Seeding notifications...");
  await db.insert(notifications).values(seedNotifications);
  console.log(`Seeded ${seedNotifications.length} notification record.`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
