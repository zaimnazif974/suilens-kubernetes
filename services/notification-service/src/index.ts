import { Elysia, t } from "elysia";
import { swagger } from "@elysiajs/swagger";
import { cors } from "@elysiajs/cors";
import { startConsumer } from "./consumer";
import { db } from "./db";
import { notifications } from "./db/schema";
import { desc } from "drizzle-orm";
import { registerWsClient, unregisterWsClient } from "./realtime";

const healthSchema = t.Object({
  status: t.String(),
  service: t.String(),
});

const notificationSchema = t.Object({
  id: t.String({ format: "uuid" }),
  orderId: t.String({ format: "uuid" }),
  type: t.String(),
  recipient: t.String({ format: "email" }),
  message: t.String(),
  sentAt: t.String({ format: "date-time" }),
});

const app = new Elysia()
  .use(cors())
  .use(
    swagger({
      path: "/swagger",
      documentation: {
        info: {
          title: "Suilens Notification Service API",
          version: "1.0.0",
          description:
            "OpenAPI docs for notification endpoints. Live notifications are broadcast through WebSocket at /ws/notifications.",
        },
      },
    }),
  )
  .get(
    "/api/notifications",
    async () => {
      const rows = await db
        .select()
        .from(notifications)
        .orderBy(desc(notifications.sentAt));

      return rows.map((row) => ({
        ...row,
        sentAt:
          row.sentAt instanceof Date ? row.sentAt.toISOString() : String(row.sentAt),
      }));
    },
    {
      detail: {
        tags: ["Notifications"],
        summary: "List notifications",
        description: "Returns persisted notifications ordered by latest sentAt.",
      },
      response: {
        200: t.Array(notificationSchema),
      },
    },
  )
  .ws("/ws/notifications", {
    open(ws: any) {
      registerWsClient(ws);
      ws.send(
        JSON.stringify({
          event: "ws.connected",
          timestamp: new Date().toISOString(),
          data: { message: "Connected to live notifications" },
        }),
      );
    },
    close(ws: any) {
      unregisterWsClient(ws);
    },
  })
  .get("/health", () => ({ status: "ok", service: "notification-service" }), {
    detail: {
      tags: ["Health"],
      summary: "Health check",
      description: "Liveness endpoint for notification service.",
    },
    response: {
      200: healthSchema,
    },
  })
  .listen(3003);

startConsumer().catch(console.error);

console.log(`Notification Service running on port ${app.server?.port}`);
