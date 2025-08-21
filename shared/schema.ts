import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const websiteAnalyses = pgTable("website_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteUrl: text("website_url").notNull(),
  keywords: json("keywords").$type<string[]>().notNull(),
  painPoints: json("pain_points").$type<string[]>().notNull(),
  userPersona: json("user_persona").$type<{
    name: string;
    age: number;
    role: string;
    description: string;
    goals: string[];
    challenges: string[];
  }>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contentPlans = pgTable("content_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  analysisId: varchar("analysis_id").references(() => websiteAnalyses.id).notNull(),
  day: integer("day").notNull(),
  platform: text("platform").notNull(), // 'twitter', 'linkedin', 'reddit'
  content: text("content").notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  postType: text("post_type").notNull(), // 'post', 'thread', 'comment'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertWebsiteAnalysisSchema = createInsertSchema(websiteAnalyses).omit({
  id: true,
  createdAt: true,
});

export const insertContentPlanSchema = createInsertSchema(contentPlans).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type WebsiteAnalysis = typeof websiteAnalyses.$inferSelect;
export type InsertWebsiteAnalysis = z.infer<typeof insertWebsiteAnalysisSchema>;
export type ContentPlan = typeof contentPlans.$inferSelect;
export type InsertContentPlan = z.infer<typeof insertContentPlanSchema>;
