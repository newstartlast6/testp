import { type User, type InsertUser, type WebsiteAnalysis, type InsertWebsiteAnalysis, type ContentPlan, type InsertContentPlan } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createWebsiteAnalysis(analysis: InsertWebsiteAnalysis): Promise<WebsiteAnalysis>;
  getWebsiteAnalysis(id: string): Promise<WebsiteAnalysis | undefined>;
  getWebsiteAnalysisByUrl(url: string): Promise<WebsiteAnalysis | undefined>;
  
  createContentPlan(plan: InsertContentPlan): Promise<ContentPlan>;
  getContentPlansByAnalysisId(analysisId: string): Promise<ContentPlan[]>;
  getContentPlansByDay(analysisId: string, day: number): Promise<ContentPlan[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private websiteAnalyses: Map<string, WebsiteAnalysis>;
  private contentPlans: Map<string, ContentPlan>;

  constructor() {
    this.users = new Map();
    this.websiteAnalyses = new Map();
    this.contentPlans = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createWebsiteAnalysis(insertAnalysis: InsertWebsiteAnalysis): Promise<WebsiteAnalysis> {
    const id = randomUUID();
    const analysis: WebsiteAnalysis = {
      id,
      websiteUrl: insertAnalysis.websiteUrl,
      keywords: Array.isArray(insertAnalysis.keywords) ? insertAnalysis.keywords : [],
      painPoints: Array.isArray(insertAnalysis.painPoints) ? insertAnalysis.painPoints : [],
      userPersona: {
        name: insertAnalysis.userPersona.name,
        age: insertAnalysis.userPersona.age,
        role: insertAnalysis.userPersona.role,
        description: insertAnalysis.userPersona.description,
        goals: Array.isArray(insertAnalysis.userPersona.goals) ? insertAnalysis.userPersona.goals : [],
        challenges: Array.isArray(insertAnalysis.userPersona.challenges) ? insertAnalysis.userPersona.challenges : [],
      },
      createdAt: new Date(),
    };
    this.websiteAnalyses.set(id, analysis);
    return analysis;
  }

  async getWebsiteAnalysis(id: string): Promise<WebsiteAnalysis | undefined> {
    return this.websiteAnalyses.get(id);
  }

  async getWebsiteAnalysisByUrl(url: string): Promise<WebsiteAnalysis | undefined> {
    return Array.from(this.websiteAnalyses.values()).find(
      (analysis) => analysis.websiteUrl === url,
    );
  }

  async createContentPlan(insertPlan: InsertContentPlan): Promise<ContentPlan> {
    const id = randomUUID();
    const plan: ContentPlan = {
      ...insertPlan,
      id,
      createdAt: new Date(),
    };
    this.contentPlans.set(id, plan);
    return plan;
  }

  async getContentPlansByAnalysisId(analysisId: string): Promise<ContentPlan[]> {
    return Array.from(this.contentPlans.values()).filter(
      (plan) => plan.analysisId === analysisId,
    );
  }

  async getContentPlansByDay(analysisId: string, day: number): Promise<ContentPlan[]> {
    return Array.from(this.contentPlans.values()).filter(
      (plan) => plan.analysisId === analysisId && plan.day === day,
    );
  }
}

export const storage = new MemStorage();
