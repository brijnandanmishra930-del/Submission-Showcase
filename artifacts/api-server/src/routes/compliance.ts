import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, complianceFlagsTable } from "@workspace/db";
import {
  ResolveComplianceFlagParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeFlag(f: typeof complianceFlagsTable.$inferSelect) {
  return {
    ...f,
    resolved: f.resolved === "true",
    createdAt: f.createdAt.toISOString(),
  };
}

router.get("/compliance-flags", async (_req, res): Promise<void> => {
  const flags = await db.select().from(complianceFlagsTable)
    .orderBy(complianceFlagsTable.createdAt);
  res.json(flags.map(serializeFlag));
});

router.post("/compliance-flags/:id/resolve", async (req, res): Promise<void> => {
  const params = ResolveComplianceFlagParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [flag] = await db.update(complianceFlagsTable)
    .set({ resolved: "true" })
    .where(eq(complianceFlagsTable.id, params.data.id))
    .returning();

  if (!flag) {
    res.status(404).json({ error: "Compliance flag not found" });
    return;
  }

  res.json(serializeFlag(flag));
});

export default router;
