import { Router, type IRouter } from "express";
import { db, contentTable, complianceFlagsTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/metrics", async (_req, res): Promise<void> => {
  const allContent = await db.select().from(contentTable);
  const allFlags = await db.select().from(complianceFlagsTable);

  const totalContent = allContent.length;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const publishedThisMonth = allContent.filter(
    c => c.status === "published" && c.publishedAt && c.publishedAt >= startOfMonth
  ).length;

  const published = allContent.filter(c => c.status === "published" && c.publishedAt);
  const avgCycleTimeDays = published.length > 0
    ? published.reduce((sum, c) => {
        const diff = Math.abs((c.publishedAt!.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24));
        return sum + diff;
      }, 0) / published.length
    : 0;

  const scored = allContent.filter(c => c.complianceScore !== null);
  const avgComplianceScore = scored.length > 0
    ? scored.reduce((sum, c) => sum + (c.complianceScore ?? 0), 0) / scored.length
    : 0;

  const pendingApprovals = allContent.filter(c => c.status === "pending_approval").length;
  const activeComplianceFlags = allFlags.filter(f => f.resolved === "false").length;

  const statusCounts: Record<string, number> = {};
  for (const c of allContent) {
    statusCounts[c.status] = (statusCounts[c.status] ?? 0) + 1;
  }
  const contentByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

  const typeCounts: Record<string, number> = {};
  for (const c of allContent) {
    typeCounts[c.contentType] = (typeCounts[c.contentType] ?? 0) + 1;
  }
  const contentByType = Object.entries(typeCounts).map(([contentType, count]) => ({ contentType, count }));

  const recentThroughput: Array<{ date: string; published: number; submitted: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayStart = new Date(dateStr);
    const dayEnd = new Date(dayStart.getTime() + 86400000);

    const publishedCount = allContent.filter(
      c => c.status === "published" && c.publishedAt && c.publishedAt >= dayStart && c.publishedAt < dayEnd
    ).length;

    const submittedCount = allContent.filter(
      c => c.createdAt >= dayStart && c.createdAt < dayEnd
    ).length;

    recentThroughput.push({ date: dateStr, published: publishedCount, submitted: submittedCount });
  }

  res.json({
    totalContent,
    publishedThisMonth,
    avgCycleTimeDays: Math.round(avgCycleTimeDays * 10) / 10,
    avgComplianceScore: Math.round(avgComplianceScore * 10) / 10,
    pendingApprovals,
    activeComplianceFlags,
    contentByStatus,
    contentByType,
    recentThroughput,
  });
});

export default router;
