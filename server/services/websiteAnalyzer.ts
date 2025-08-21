import * as cheerio from 'cheerio';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface WebsiteContent {
  title: string;
  description: string;
  headings: string[];
  paragraphs: string[];
  keywords: string[];
}

export interface AnalysisResult {
  keywords: string[];
  painPoints: string[];
  userPersona: {
    name: string;
    age: number;
    role: string;
    description: string;
    goals: string[];
    challenges: string[];
  };
}

export class WebsiteAnalyzer {
  private isTestMode(): boolean {
    return process.env.NODE_ENV === 'development' && process.env.TEST_MODE === 'true';
  }

  private getDummyContent(url: string): WebsiteContent {
    return {
      title: "Innovative Project Management Software | TaskFlow Pro",
      description: "Streamline your team's workflow with our intuitive project management platform. Boost productivity, track progress, and deliver projects on time.",
      headings: [
        "Transform Your Team's Productivity",
        "Powerful Features for Modern Teams",
        "Real-time Collaboration",
        "Advanced Analytics & Reporting",
        "Trusted by 10,000+ Companies"
      ],
      paragraphs: [
        "TaskFlow Pro revolutionizes how teams manage projects with intelligent automation and seamless collaboration tools.",
        "Our platform eliminates the chaos of scattered communication and missed deadlines by centralizing everything your team needs.",
        "Advanced analytics provide deep insights into team performance and project bottlenecks.",
        "Integration with 50+ popular tools means you can work within your existing ecosystem.",
        "Security-first architecture ensures your data is protected with enterprise-grade encryption."
      ],
      keywords: ["project management", "team collaboration", "productivity", "workflow automation"]
    };
  }

  private getDummyAnalysis(): AnalysisResult {
    return {
      keywords: [
        "project management",
        "team collaboration", 
        "workflow automation",
        "productivity tools",
        "task tracking",
        "deadline management",
        "team communication",
        "progress monitoring"
      ],
      painPoints: [
        "Scattered communication across multiple platforms",
        "Missed deadlines due to poor visibility",
        "Inefficient task assignment and tracking",
        "Lack of real-time project progress updates",
        "Difficulty managing multiple projects simultaneously",
        "Time wasted on manual status reports"
      ],
      userPersona: {
        name: "Sarah Thompson",
        age: 34,
        role: "Project Manager",
        description: "An experienced project manager leading cross-functional teams in a mid-size tech company. She values efficiency, clear communication, and data-driven decision making.",
        goals: [
          "Deliver projects on time and within budget",
          "Improve team communication and collaboration",
          "Increase overall team productivity",
          "Reduce manual administrative work"
        ],
        challenges: [
          "Managing multiple projects with competing priorities",
          "Keeping stakeholders informed without overwhelming them",
          "Ensuring team members stay focused and motivated",
          "Adapting to changing project requirements quickly"
        ]
      }
    };
  }

  async scrapeWebsite(url: string): Promise<WebsiteContent> {
    if (this.isTestMode()) {
      console.log("🧪 Test mode: Using dummy website content");
      return this.getDummyContent(url);
    }
    try {
      // Ensure URL has protocol
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch website: ${response.statusText}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // Extract content
      const title = $('title').text() || '';
      const description = $('meta[name="description"]').attr('content') || '';
      
      const headings: string[] = [];
      $('h1, h2, h3').each((_, el) => {
        const text = $(el).text().trim();
        if (text) headings.push(text);
      });

      const paragraphs: string[] = [];
      $('p').each((_, el) => {
        const text = $(el).text().trim();
        if (text.length > 50) paragraphs.push(text);
      });

      // Extract potential keywords from meta tags
      const metaKeywords = $('meta[name="keywords"]').attr('content') || '';
      const keywords = metaKeywords.split(',').map(k => k.trim()).filter(k => k);

      return {
        title,
        description,
        headings: headings.slice(0, 10), // Limit to first 10 headings
        paragraphs: paragraphs.slice(0, 15), // Limit to first 15 paragraphs
        keywords
      };
    } catch (error: any) {
      throw new Error(`Website scraping failed: ${error?.message || 'Unknown error'}`);
    }
  }

  async analyzeContent(content: WebsiteContent): Promise<AnalysisResult> {
    if (this.isTestMode()) {
      console.log("🧪 Test mode: Using dummy analysis data");
      return this.getDummyAnalysis();
    }
    
    try {
      const prompt = `
        Analyze the following website content and provide a detailed marketing analysis.
        
        Website Title: ${content.title}
        Description: ${content.description}
        Headings: ${content.headings.join(', ')}
        Content Sample: ${content.paragraphs.slice(0, 5).join(' ')}
        
        Please analyze this content and respond with JSON in this exact format:
        {
          "keywords": ["array", "of", "relevant", "keywords"],
          "painPoints": ["array", "of", "customer", "pain", "points"],
          "userPersona": {
            "name": "Realistic name",
            "age": 30,
            "role": "Job title",
            "description": "Detailed description of the persona",
            "goals": ["array", "of", "goals"],
            "challenges": ["array", "of", "challenges"]
          }
        }
        
        Focus on:
        1. Extract 5-8 relevant keywords that represent the business/product
        2. Identify 4-6 key pain points the target audience faces
        3. Create a realistic user persona based on who would use this product/service
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a marketing analysis expert. Analyze website content and provide structured insights for content marketing strategies."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      // Validate the structure
      if (!result.keywords || !result.painPoints || !result.userPersona) {
        throw new Error('Invalid analysis result structure');
      }

      return result as AnalysisResult;
    } catch (error: any) {
      throw new Error(`Content analysis failed: ${error?.message || 'Unknown error'}`);
    }
  }
}

export const websiteAnalyzer = new WebsiteAnalyzer();
