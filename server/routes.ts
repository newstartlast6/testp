import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { websiteAnalyzer } from "./services/websiteAnalyzer";
import { contentGenerator } from "./services/contentGenerator";
import { insertWebsiteAnalysisSchema, insertContentPlanSchema } from "@shared/schema";
import { z } from "zod";

const analyzeWebsiteSchema = z.object({
  websiteUrl: z.string().url("Please provide a valid website URL"),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Analyze website endpoint
  app.post("/api/analyze-website", async (req, res) => {
    try {
      const { websiteUrl } = analyzeWebsiteSchema.parse(req.body);

      // Check if analysis already exists
      const existingAnalysis = await storage.getWebsiteAnalysisByUrl(websiteUrl);
      if (existingAnalysis) {
        return res.json({ 
          success: true, 
          analysis: existingAnalysis,
          message: "Using cached analysis" 
        });
      }

      // Scrape and analyze website
      const websiteContent = await websiteAnalyzer.scrapeWebsite(websiteUrl);
      const analysisResult = await websiteAnalyzer.analyzeContent(websiteContent);

      // Save analysis
      const analysis = await storage.createWebsiteAnalysis({
        websiteUrl,
        keywords: analysisResult.keywords,
        painPoints: analysisResult.painPoints,
        userPersona: analysisResult.userPersona,
      });

      res.json({ 
        success: true, 
        analysis,
        message: "Website analyzed successfully" 
      });
    } catch (error: any) {
      console.error("Website analysis error:", error);
      res.status(400).json({ 
        success: false, 
        message: error?.message || "Failed to analyze website" 
      });
    }
  });

  // Generate content plan endpoint
  app.post("/api/generate-content-plan", async (req, res) => {
    try {
      const { analysisId, days = 7, frequency } = req.body;

      if (!analysisId) {
        return res.status(400).json({ 
          success: false, 
          message: "Analysis ID is required" 
        });
      }

      const analysis = await storage.getWebsiteAnalysis(analysisId);
      if (!analysis) {
        return res.status(404).json({ 
          success: false, 
          message: "Analysis not found" 
        });
      }

      // Check if content plan already exists
      const existingPlans = await storage.getContentPlansByAnalysisId(analysisId);
      if (existingPlans.length > 0) {
        return res.json({ 
          success: true, 
          contentPlans: existingPlans,
          message: "Using existing content plan" 
        });
      }

      // Generate content plan
      const contentPlanItems = await contentGenerator.generateContentPlan(
        analysis, 
        days, 
        frequency
      );

      // Save content plan items
      const savedPlans = [];
      for (const item of contentPlanItems) {
        const plan = await storage.createContentPlan({
          analysisId,
          day: item.day,
          platform: item.platform,
          content: item.content,
          scheduledTime: item.scheduledTime,
          postType: item.postType,
        });
        savedPlans.push(plan);
      }

      res.json({ 
        success: true, 
        contentPlans: savedPlans,
        message: "Content plan generated successfully" 
      });
    } catch (error: any) {
      console.error("Content plan generation error:", error);
      res.status(500).json({ 
        success: false, 
        message: error?.message || "Failed to generate content plan" 
      });
    }
  });

  // Get content plans by analysis ID
  app.get("/api/content-plans/:analysisId", async (req, res) => {
    try {
      const { analysisId } = req.params;
      const contentPlans = await storage.getContentPlansByAnalysisId(analysisId);
      
      res.json({ 
        success: true, 
        contentPlans 
      });
    } catch (error) {
      console.error("Get content plans error:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch content plans" 
      });
    }
  });

  // Get content plans by day
  app.get("/api/content-plans/:analysisId/day/:day", async (req, res) => {
    try {
      const { analysisId, day } = req.params;
      const contentPlans = await storage.getContentPlansByDay(analysisId, parseInt(day));
      
      res.json({ 
        success: true, 
        contentPlans 
      });
    } catch (error) {
      console.error("Get content plans by day error:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch content plans for day" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
