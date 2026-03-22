import { db, contentTable, pipelineEventsTable, complianceFlagsTable } from "@workspace/db";

async function seed() {
  console.log("Seeding demo data...");

  const contents = await db.insert(contentTable).values([
    {
      title: "Q2 Product Launch Announcement",
      body: "We are thrilled to announce our revolutionary new platform that transforms how enterprises manage their content operations. Our AI-powered solution reduces content cycle time by 83%, enabling teams to focus on creative strategy rather than manual coordination. Early adopters have seen remarkable results, with some reporting over 90% reduction in compliance incidents.",
      contentType: "blog",
      status: "published",
      channel: "blog",
      targetAudience: "Enterprise decision makers",
      language: "English",
      complianceScore: 92,
      engagementScore: 87,
      reviewerNote: "Excellent content. Approved for immediate publication.",
      localizedVersions: 3,
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      title: "LinkedIn: AI Transforms Content Ops",
      body: "Content teams lose 60% of their time to coordination overhead — not creation. Our multi-agent AI pipeline automates the entire lifecycle: draft, review, localize, publish. One customer went from 18-day cycles to 2.5 days. The future of content is autonomous. Are you ready?",
      contentType: "social",
      status: "published",
      channel: "linkedin",
      targetAudience: "Content marketing professionals",
      language: "English",
      complianceScore: 95,
      engagementScore: 91,
      reviewerNote: "Great post. On-brand and compelling.",
      localizedVersions: 2,
      publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Customer Success Story: Global Manufacturing Co",
      body: "Global Manufacturing Co faced a critical challenge: 500 pieces of product documentation needing simultaneous localization across 8 markets, with strict regulatory compliance requirements. Our platform's Localization Agent and Legal Compliance Agent worked in parallel, achieving 97% compliance score on first pass. Time to market: 3 days instead of 6 weeks.",
      contentType: "blog",
      status: "pending_approval",
      channel: "all",
      targetAudience: "Enterprise buyers",
      language: "English",
      complianceScore: 88,
      engagementScore: 79,
      reviewerNote: null,
      localizedVersions: 4,
      publishedAt: null,
    },
    {
      title: "Email Campaign: Q3 Feature Preview",
      body: "Dear valued customer, We are excited to share a preview of our upcoming features designed to make your content operations even more powerful. Next quarter brings advanced analytics, real-time compliance monitoring, and expanded language support for 40+ locales.",
      contentType: "email",
      status: "pending_approval",
      channel: "email",
      targetAudience: "Existing customers",
      language: "English",
      complianceScore: 91,
      engagementScore: 74,
      reviewerNote: null,
      localizedVersions: 2,
      publishedAt: null,
    },
    {
      title: "Sales Deck: ContentOps ROI Calculator",
      body: "ContentOps AI delivers measurable ROI from day one. For a 20-person content team: $492K in coordination cost savings, $540K in revenue recovery from faster cycle times, $238K in compliance risk reduction, $202K in localization cost savings. Total annual value: $1.47M against $180K platform cost. ROI: 718%. Payback in 1.5 months.",
      contentType: "sales",
      status: "compliance_check",
      channel: "all",
      targetAudience: "CFOs and procurement",
      language: "English",
      complianceScore: null,
      engagementScore: 82,
      reviewerNote: null,
      localizedVersions: null,
      publishedAt: null,
    },
    {
      title: "Twitter Thread: Content Automation 101",
      body: "1/ Most enterprises are still running content like it's 2015. Manual reviews. Email chains for approvals. Localization vendors with 3-week turnarounds. There's a better way. Thread 🧵 2/ The content lifecycle has 5 stages: Draft → Brand Review → Legal Compliance → Localization → Distribution. Each stage is a bottleneck. Each bottleneck is automatable. 3/ Multi-agent AI handles each stage in parallel. Human reviewers only step in at the approval gate. Result: 83% faster cycles, 85% fewer compliance incidents.",
      contentType: "social",
      status: "draft",
      channel: "twitter",
      targetAudience: "Marketing ops community",
      language: "English",
      complianceScore: null,
      engagementScore: 68,
      reviewerNote: null,
      localizedVersions: null,
      publishedAt: null,
    },
    {
      title: "Whitepaper: The Future of Enterprise Content",
      body: "The enterprise content landscape is undergoing a fundamental transformation. As AI capabilities mature, the traditional content production model — characterized by linear workflows, human bottlenecks, and siloed tools — is being replaced by autonomous multi-agent systems that can operate at machine speed and enterprise scale.",
      contentType: "blog",
      status: "rejected",
      channel: "blog",
      targetAudience: "CXOs and analysts",
      language: "English",
      complianceScore: 45,
      engagementScore: 71,
      reviewerNote: "Compliance score too low. Risk phrases flagged by Legal Agent need revision.",
      localizedVersions: null,
      publishedAt: null,
    },
  ]).returning();

  const pendingApprovalPiece = contents.find(c => c.status === "pending_approval");
  const compliancePiece = contents.find(c => c.status === "compliance_check");
  const publishedPiece1 = contents.find(c => c.title.includes("Q2 Product Launch"));
  const rejectedPiece = contents.find(c => c.status === "rejected");

  if (pendingApprovalPiece) {
    await db.insert(pipelineEventsTable).values([
      { contentId: pendingApprovalPiece.id, agentName: "Draft Agent", stageName: "draft", action: "content_refined", details: "Refined content structure for blog on all channels. Applied SEO optimization, engagement hooks, and enterprise tone.", success: "true" },
      { contentId: pendingApprovalPiece.id, agentName: "Brand Review Agent", stageName: "review", action: "brand_check_passed", details: "Content passes brand voice and terminology guidelines. Tone consistent with enterprise brand standards.", success: "true" },
      { contentId: pendingApprovalPiece.id, agentName: "Legal Compliance Agent", stageName: "compliance_check", action: "compliance_check_passed", details: "Compliance score: 88/100. 0 flag(s) created. Content cleared for localization.", success: "true" },
      { contentId: pendingApprovalPiece.id, agentName: "Localization Agent", stageName: "localization", action: "localization_complete", details: "Generated 4 localized version(s) for markets: Spanish, French, German, Japanese.", success: "true" },
      { contentId: pendingApprovalPiece.id, agentName: "Pipeline Orchestrator", stageName: "pending_approval", action: "awaiting_human_review", details: "Pipeline complete. Content is awaiting human approval before publication.", success: "true" },
    ]);
  }

  if (compliancePiece) {
    await db.insert(pipelineEventsTable).values([
      { contentId: compliancePiece.id, agentName: "Draft Agent", stageName: "draft", action: "content_refined", details: "Refined sales deck content. Applied executive-level tone and ROI-focused narrative structure.", success: "true" },
      { contentId: compliancePiece.id, agentName: "Brand Review Agent", stageName: "review", action: "brand_check_passed", details: "Content passes brand voice guidelines. Financial figures verified against approved claims.", success: "true" },
    ]);
  }

  if (publishedPiece1) {
    await db.insert(pipelineEventsTable).values([
      { contentId: publishedPiece1.id, agentName: "Draft Agent", stageName: "draft", action: "content_refined", details: "Optimized blog structure for SEO and readability. Applied enterprise tone guidelines.", success: "true" },
      { contentId: publishedPiece1.id, agentName: "Brand Review Agent", stageName: "review", action: "brand_check_passed", details: "All brand guidelines satisfied. Terminology aligned with product naming conventions.", success: "true" },
      { contentId: publishedPiece1.id, agentName: "Legal Compliance Agent", stageName: "compliance_check", action: "compliance_check_passed", details: "Compliance score: 92/100. Content cleared for localization.", success: "true" },
      { contentId: publishedPiece1.id, agentName: "Localization Agent", stageName: "localization", action: "localization_complete", details: "Generated 3 localized versions for Spanish, French, German markets.", success: "true" },
      { contentId: publishedPiece1.id, agentName: "Human Reviewer", stageName: "pending_approval", action: "approved", details: "Approved by human reviewer. Note: \"Excellent content. Approved for immediate publication.\"", success: "true" },
      { contentId: publishedPiece1.id, agentName: "Distribution Agent", stageName: "distribution", action: "published_to_blog", details: "Content successfully formatted and published to Blog. Analytics tracking enabled.", success: "true" },
    ]);
  }

  if (rejectedPiece) {
    await db.insert(pipelineEventsTable).values([
      { contentId: rejectedPiece.id, agentName: "Draft Agent", stageName: "draft", action: "content_refined", details: "Content structured for whitepaper format.", success: "true" },
      { contentId: rejectedPiece.id, agentName: "Brand Review Agent", stageName: "review", action: "brand_check_passed", details: "Brand voice acceptable.", success: "true" },
      { contentId: rejectedPiece.id, agentName: "Legal Compliance Agent", stageName: "compliance_check", action: "compliance_check_failed", details: "Compliance score: 45/100. 2 flag(s) created. Score below threshold (60). Content rejected.", success: "false" },
    ]);

    await db.insert(complianceFlagsTable).values([
      {
        contentId: rejectedPiece.id,
        contentTitle: rejectedPiece.title,
        flagType: "regulatory",
        severity: "high",
        description: "Phrase 'guaranteed results' detected. May violate FTC advertising guidelines. Remove or qualify with specific conditions.",
        resolved: "false",
      },
      {
        contentId: rejectedPiece.id,
        contentTitle: rejectedPiece.title,
        flagType: "regulatory",
        severity: "high",
        description: "Phrase 'risk-free' detected. Unqualified performance claims create legal exposure. Replace with data-backed statements.",
        resolved: "false",
      },
    ]);
  }

  if (pendingApprovalPiece) {
    await db.insert(complianceFlagsTable).values([
      {
        contentId: pendingApprovalPiece.id,
        contentTitle: pendingApprovalPiece.title,
        flagType: "tone",
        severity: "low",
        description: "Opening paragraph slightly formal for target audience. Consider a more conversational opener to improve engagement.",
        resolved: "true",
      },
    ]);
  }

  console.log(`Seeded ${contents.length} content pieces with pipeline events and compliance flags.`);
}

seed().catch(console.error).finally(() => process.exit(0));
