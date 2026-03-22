import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contentTable = pgTable("content", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  contentType: text("content_type").notNull().default("blog"),
  status: text("status").notNull().default("draft"),
  channel: text("channel").notNull().default("all"),
  targetAudience: text("target_audience").notNull().default("general"),
  language: text("language").notNull().default("English"),
  complianceScore: integer("compliance_score"),
  engagementScore: integer("engagement_score"),
  reviewerNote: text("reviewer_note"),
  localizedVersions: integer("localized_versions"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertContentSchema = createInsertSchema(contentTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertContent = z.infer<typeof insertContentSchema>;
export type Content = typeof contentTable.$inferSelect;

export const pipelineEventsTable = pgTable("pipeline_events", {
  id: serial("id").primaryKey(),
  contentId: integer("content_id").notNull(),
  agentName: text("agent_name").notNull(),
  stageName: text("stage_name").notNull(),
  action: text("action").notNull(),
  details: text("details").notNull(),
  success: text("success").notNull().default("true"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPipelineEventSchema = createInsertSchema(pipelineEventsTable).omit({ id: true, createdAt: true });
export type InsertPipelineEvent = z.infer<typeof insertPipelineEventSchema>;
export type PipelineEvent = typeof pipelineEventsTable.$inferSelect;

export const complianceFlagsTable = pgTable("compliance_flags", {
  id: serial("id").primaryKey(),
  contentId: integer("content_id").notNull(),
  contentTitle: text("content_title").notNull(),
  flagType: text("flag_type").notNull(),
  severity: text("severity").notNull().default("medium"),
  description: text("description").notNull(),
  resolved: text("resolved").notNull().default("false"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertComplianceFlagSchema = createInsertSchema(complianceFlagsTable).omit({ id: true, createdAt: true });
export type InsertComplianceFlag = z.infer<typeof insertComplianceFlagSchema>;
export type ComplianceFlag = typeof complianceFlagsTable.$inferSelect;
