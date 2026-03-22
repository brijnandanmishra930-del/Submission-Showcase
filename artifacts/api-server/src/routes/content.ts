import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, contentTable, pipelineEventsTable } from "@workspace/db";
import {
  ListContentQueryParams,
  CreateContentBody,
  GetContentParams,
  UpdateContentBody,
  UpdateContentParams,
  DeleteContentParams,
  SubmitContentParams,
  ApproveContentParams,
  ApproveContentBody,
  RejectContentParams,
  RejectContentBody,
  PublishContentParams,
  GetPipelineEventsParams,
} from "@workspace/api-zod";
import { runPipeline, runDistributionAgent } from "../lib/pipeline";

const router: IRouter = Router();

function serializeContent(c: typeof contentTable.$inferSelect) {
  return {
    ...c,
    complianceScore: c.complianceScore ?? null,
    engagementScore: c.engagementScore ?? null,
    reviewerNote: c.reviewerNote ?? null,
    localizedVersions: c.localizedVersions ?? null,
    publishedAt: c.publishedAt?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

function serializeEvent(e: typeof pipelineEventsTable.$inferSelect) {
  return {
    ...e,
    success: e.success === "true",
    createdAt: e.createdAt.toISOString(),
  };
}

router.get("/content", async (req, res): Promise<void> => {
  const params = ListContentQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db.select().from(contentTable).$dynamic();

  const results = await db.select().from(contentTable).orderBy(desc(contentTable.createdAt));
  const filtered = results.filter(c => {
    if (params.data.status && c.status !== params.data.status) return false;
    if (params.data.contentType && c.contentType !== params.data.contentType) return false;
    if (params.data.channel && c.channel !== params.data.channel) return false;
    return true;
  });

  res.json(filtered.map(serializeContent));
});

router.post("/content", async (req, res): Promise<void> => {
  const parsed = CreateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const engagementScore = Math.floor(Math.random() * 30) + 60;

  const [content] = await db.insert(contentTable).values({
    ...parsed.data,
    status: "draft",
    engagementScore,
  }).returning();

  res.status(201).json(serializeContent(content));
});

router.get("/content/:id", async (req, res): Promise<void> => {
  const params = GetContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [content] = await db.select().from(contentTable).where(eq(contentTable.id, params.data.id));
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  res.json(serializeContent(content));
});

router.patch("/content/:id", async (req, res): Promise<void> => {
  const params = UpdateContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [content] = await db.update(contentTable)
    .set(parsed.data)
    .where(eq(contentTable.id, params.data.id))
    .returning();

  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  res.json(serializeContent(content));
});

router.delete("/content/:id", async (req, res): Promise<void> => {
  const params = DeleteContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [content] = await db.delete(contentTable).where(eq(contentTable.id, params.data.id)).returning();
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/content/:id/submit", async (req, res): Promise<void> => {
  const params = SubmitContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [content] = await db.select().from(contentTable).where(eq(contentTable.id, params.data.id));
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  if (content.status !== "draft" && content.status !== "rejected") {
    res.status(400).json({ error: "Content is already in the pipeline" });
    return;
  }

  await runPipeline(params.data.id);

  const [updated] = await db.select().from(contentTable).where(eq(contentTable.id, params.data.id));
  res.json(serializeContent(updated));
});

router.post("/content/:id/approve", async (req, res): Promise<void> => {
  const params = ApproveContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = ApproveContentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [content] = await db.select().from(contentTable).where(eq(contentTable.id, params.data.id));
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  if (content.status !== "pending_approval") {
    res.status(400).json({ error: "Content is not awaiting approval" });
    return;
  }

  const [updated] = await db.update(contentTable)
    .set({ status: "approved", reviewerNote: body.data.reviewerNote })
    .where(eq(contentTable.id, params.data.id))
    .returning();

  await db.insert(pipelineEventsTable).values({
    contentId: params.data.id,
    agentName: "Human Reviewer",
    stageName: "pending_approval",
    action: "approved",
    details: `Approved by human reviewer. Note: "${body.data.reviewerNote}"`,
    success: "true",
  });

  res.json(serializeContent(updated));
});

router.post("/content/:id/reject", async (req, res): Promise<void> => {
  const params = RejectContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = RejectContentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [content] = await db.select().from(contentTable).where(eq(contentTable.id, params.data.id));
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  if (content.status !== "pending_approval") {
    res.status(400).json({ error: "Content is not awaiting approval" });
    return;
  }

  const [updated] = await db.update(contentTable)
    .set({ status: "rejected", reviewerNote: body.data.reviewerNote })
    .where(eq(contentTable.id, params.data.id))
    .returning();

  await db.insert(pipelineEventsTable).values({
    contentId: params.data.id,
    agentName: "Human Reviewer",
    stageName: "pending_approval",
    action: "rejected",
    details: `Rejected by human reviewer. Note: "${body.data.reviewerNote}"`,
    success: "false",
  });

  res.json(serializeContent(updated));
});

router.post("/content/:id/publish", async (req, res): Promise<void> => {
  const params = PublishContentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [content] = await db.select().from(contentTable).where(eq(contentTable.id, params.data.id));
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  if (content.status !== "approved") {
    res.status(400).json({ error: "Content must be approved before publishing" });
    return;
  }

  await runDistributionAgent(params.data.id, content.channel);

  const [updated] = await db.update(contentTable)
    .set({ status: "published", publishedAt: new Date() })
    .where(eq(contentTable.id, params.data.id))
    .returning();

  res.json(serializeContent(updated));
});

router.get("/content/:id/pipeline-events", async (req, res): Promise<void> => {
  const params = GetPipelineEventsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [content] = await db.select().from(contentTable).where(eq(contentTable.id, params.data.id));
  if (!content) {
    res.status(404).json({ error: "Content not found" });
    return;
  }

  const events = await db.select().from(pipelineEventsTable)
    .where(eq(pipelineEventsTable.contentId, params.data.id))
    .orderBy(pipelineEventsTable.createdAt);

  res.json(events.map(serializeEvent));
});

export default router;
