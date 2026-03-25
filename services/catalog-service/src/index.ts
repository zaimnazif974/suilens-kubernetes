import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { db } from "./db";
import { lenses } from "./db/schema";
import { eq } from "drizzle-orm";

const lensSchema = t.Object({
  id: t.String({ format: "uuid" }),
  modelName: t.String(),
  manufacturerName: t.String(),
  minFocalLength: t.Number(),
  maxFocalLength: t.Number(),
  maxAperture: t.String(),
  mountType: t.String(),
  dayPrice: t.String(),
  weekendPrice: t.String(),
  description: t.Nullable(t.String()),
});

const errorSchema = t.Object({
  error: t.String(),
});

const healthSchema = t.Object({
  status: t.String(),
  service: t.String(),
});

const app = new Elysia()
  .use(cors())
  .use(
    swagger({
      path: "/swagger",
      documentation: {
        info: {
          title: "Suilens Catalog Service API",
          version: "1.0.0",
          description: "OpenAPI docs for catalog endpoints.",
        },
      },
    }),
  )
  .get("/api/lenses", async () => {
    return db.select().from(lenses);
  }, {
    detail: {
      tags: ["Catalog"],
      summary: "List all lenses",
      description: "Returns all lenses from catalog database.",
    },
    response: {
      200: t.Array(lensSchema),
    },
  })
  .get("/api/lenses/:id", async ({ params, set }) => {
    const results = await db
      .select()
      .from(lenses)
      .where(eq(lenses.id, params.id));
    if (!results[0]) {
      set.status = 404;
      return { error: "Lens not found" };
    }
    return results[0];
  }, {
    params: t.Object({
      id: t.String({ format: "uuid" }),
    }),
    detail: {
      tags: ["Catalog"],
      summary: "Get lens by id",
      description: "Returns a single lens by UUID.",
    },
    response: {
      200: lensSchema,
      404: errorSchema,
    },
  })
  .get("/health", () => ({ status: "ok", service: "catalog-service" }), {
    detail: {
      tags: ["Health"],
      summary: "Health check",
      description: "Liveness endpoint for catalog service.",
    },
    response: {
      200: healthSchema,
    },
  })
  .listen(3001);

console.log(`Catalog Service running on port ${app.server?.port}`);
