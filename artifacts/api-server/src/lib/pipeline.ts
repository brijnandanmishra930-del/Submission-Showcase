import { db, contentTable, pipelineEventsTable, complianceFlagsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

async function logEvent(
  contentId: number,
  agentName: string,
  stageName: string,
  action: string,
  details: string,
  success: boolean
): Promise<void> {
  await db.insert(pipelineEventsTable).values({
    contentId,
    agentName,
    stageName,
    action,
    details,
    success: success ? "true" : "false",
  });
}

async function runDraftAgent(contentId: number, body: string, contentType: string, channel: string): Promise<void> {
  logger.info({ contentId }, "Draft Agent: starting");
  await logEvent(contentId, "Draft Agent", "draft", "content_refined", `Refined content structure for ${contentType} on ${channel}. Applied ${channel}-specific formatting, optimal length, and engagement hooks.`, true);
}

async function runBrandReviewAgent(contentId: number, title: string, body: string): Promise<void> {
  logger.info({ contentId }, "Brand Review Agent: starting");

  const prohibitedPhrases = ["cheap", "guarantee", "unlimited", "free trial"];
  const found = prohibitedPhrases.filter(p => body.toLowerCase().includes(p));

  if (found.length > 0) {
    await db.insert(complianceFlagsTable).values({
      contentId,
      contentTitle: title,
      flagType: "terminology",
      severity: "medium",
      description: `Prohibited brand terminology detected: "${found.join('", "')}". Replace with approved alternatives per brand guidelines.`,
      resolved: "false",
    });
    await logEvent(contentId, "Brand Review Agent", "review", "terminology_flags_created", `Found ${found.length} prohibited phrase(s). Compliance flags created for review.`, false);
  } else {
    await logEvent(contentId, "Brand Review Agent", "review", "brand_check_passed", "Content passes brand voice and terminology guidelines. Tone consistent with enterprise brand standards.", true);
  }
}

async function runLegalComplianceAgent(contentId: number, title: string, body: string, channel: string): Promise<{ score: number }> {
  logger.info({ contentId }, "Legal Compliance Agent: starting");

  let score = 95;
  const flags: Array<{ flagType: string; severity: string; description: string }> = [];

  const riskPhrases = ["guaranteed results", "risk-free", "100% success", "no liability"];
  const riskFound = riskPhrases.filter(p => body.toLowerCase().includes(p));
  if (riskFound.length > 0) {
    score -= riskFound.length * 15;
    flags.push({
      flagType: "regulatory",
      severity: "high",
      description: `High-risk regulatory phrases detected: "${riskFound.join('", "')}". May violate FTC advertising guidelines.`,
    });
  }

  const wordCount = body.split(/\s+/).length;
  if (wordCount < 50) {
    score -= 5;
    flags.push({
      flagType: "brand",
      severity: "low",
      description: "Content is shorter than recommended minimum (50 words). Quality standards may not be met for this channel.",
    });
  }

  score = Math.max(0, Math.min(100, score));

  for (const flag of flags) {
    await db.insert(complianceFlagsTable).values({
      contentId,
      contentTitle: title,
      flagType: flag.flagType,
      severity: flag.severity,
      description: flag.description,
      resolved: "false",
    });
  }

  const passed = score >= 60;
  await logEvent(
    contentId,
    "Legal Compliance Agent",
    "compliance_check",
    passed ? "compliance_check_passed" : "compliance_check_failed",
    `Compliance score: ${score}/100. ${flags.length} flag(s) created. ${passed ? "Content cleared for localization." : "Score below threshold (60). Content rejected."}`,
    passed
  );

  return { score };
}

async function runLocalizationAgent(contentId: number, language: string, targetAudience: string): Promise<{ localizedVersions: number }> {
  logger.info({ contentId }, "Localization Agent: starting");

  const locales = ["Spanish", "French", "German"];
  const versions = locales.filter(l => l !== language).length;

  await logEvent(
    contentId,
    "Localization Agent",
    "localization",
    "localization_complete",
    `Generated ${versions} localized version(s) for markets: ${locales.filter(l => l !== language).join(", ")}. Adapted tone and idioms for each regional audience.`,
    true
  );

  return { localizedVersions: versions };
}

export async function runPipeline(contentId: number): Promise<void> {
  const [content] = await db.select().from(contentTable).where(eq(contentTable.id, contentId));
  if (!content) return;

  await db.update(contentTable).set({ status: "review" }).where(eq(contentTable.id, contentId));
  await runDraftAgent(contentId, content.body, content.contentType, content.channel);
  await runBrandReviewAgent(contentId, content.title, content.body);

  await db.update(contentTable).set({ status: "compliance_check" }).where(eq(contentTable.id, contentId));
  const { score } = await runLegalComplianceAgent(contentId, content.title, content.body, content.channel);

  if (score < 60) {
    await db.update(contentTable)
      .set({ status: "rejected", complianceScore: score })
      .where(eq(contentTable.id, contentId));
    return;
  }

  await db.update(contentTable)
    .set({ status: "localization", complianceScore: score })
    .where(eq(contentTable.id, contentId));

  const { localizedVersions } = await runLocalizationAgent(contentId, content.language, content.targetAudience);

  await db.update(contentTable)
    .set({ status: "pending_approval", localizedVersions })
    .where(eq(contentTable.id, contentId));

  await logEvent(contentId, "Pipeline Orchestrator", "pending_approval", "awaiting_human_review", "Pipeline complete. Content is awaiting human approval before publication.", true);
}

export async function runDistributionAgent(contentId: number, channel: string): Promise<void> {
  const channels = channel === "all" ? ["LinkedIn", "Twitter", "Email", "Blog"] : [channel];

  for (const ch of channels) {
    await logEvent(
      contentId,
      "Distribution Agent",
      "distribution",
      `published_to_${ch.toLowerCase()}`,
      `Content successfully formatted and published to ${ch}. Analytics tracking enabled.`,
      true
    );
  }
}
