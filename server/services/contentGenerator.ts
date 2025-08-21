import OpenAI from 'openai';
import { type WebsiteAnalysis } from '@shared/schema';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface ContentPlanItem {
  day: number;
  platform: 'twitter' | 'linkedin' | 'reddit';
  content: string;
  scheduledTime: string;
  postType: 'post' | 'thread' | 'comment';
}

export interface ChannelFrequency {
  linkedin: number; // posts per day
  twitter: number;  // posts per day
  reddit: number;   // posts per day
}

export class ContentGenerator {
  private defaultFrequency: ChannelFrequency = {
    linkedin: 2,
    twitter: 2,
    reddit: 1
  };

  private isTestMode(): boolean {
    return process.env.NODE_ENV === 'development' && process.env.TEST_MODE === 'true';
  }

  private getDummyContentPlan(analysis: WebsiteAnalysis, days: number = 7): ContentPlanItem[] {
    const dummyContent: ContentPlanItem[] = [];
    
    const twitterPosts = [
      "🎯 Project deadlines slipping through the cracks? Here's a simple framework that helped us reduce missed deadlines by 70%:\n\n✅ Break large tasks into 2-day sprints\n✅ Daily 15-min check-ins\n✅ Visual progress tracking\n\nWhat's your go-to strategy? #ProjectManagement #Productivity",
      "💡 The #1 mistake I see in project management?\n\nNot communicating the 'why' behind tasks.\n\nWhen your team understands the impact of their work, everything changes:\n→ Higher engagement\n→ Better quality\n→ Faster delivery\n\nHow do you connect tasks to purpose? #Leadership"
    ];

    const linkedinPosts = [
      "After managing 50+ projects over the past 3 years, I've learned that the most successful teams share one crucial trait: psychological safety.\n\nWhen team members feel safe to:\n→ Ask questions without judgment\n→ Admit mistakes early\n→ Challenge ideas constructively\n→ Share creative solutions\n\nProjects don't just succeed - they excel.\n\nYesterday, our team caught a critical issue 2 weeks before launch because someone felt comfortable speaking up about their concerns.\n\nHow do you foster psychological safety in your teams?\n\n#ProjectManagement #TeamLeadership #WorkplaceCulture",
      "🚀 Why most project management tools fail (and what actually works)\n\nI've tried dozens of PM tools over the years. The fancy ones with AI features, the simple ones with basic task lists, and everything in between.\n\nHere's what I learned:\n\nTools don't make projects successful. People do.\n\nThe best system is the one your team actually uses. Sometimes that's a complex platform. Sometimes it's a shared Google Doc.\n\nKey insight: Focus 20% on choosing tools, 80% on team adoption and processes.\n\nWhat's your team's go-to project management approach?\n\n#ProjectManagement #Productivity #TeamWork"
    ];

    const redditPosts = [
      "TITLE: Project managers of Reddit - what's the weirdest excuse you've heard for a missed deadline?\n\nCONTENT: I'll start: \"My cat unplugged my computer and I lost everything\" (spoiler: they didn't have backups)\n\nBut seriously, what are some creative excuses you've encountered? And more importantly, how do you help team members avoid these situations in the first place?\n\nLooking for both funny stories and genuine advice for better project management!",
      "TITLE: DAE struggle with scope creep? How do you handle it without being the 'mean' PM?\n\nCONTENT: I'm relatively new to project management (6 months in) and I keep running into the same issue. Stakeholders keep adding 'small requests' that aren't so small when you add them up.\n\nI know I need to push back, but I don't want to seem difficult or uncooperative. How do you experienced PMs handle scope creep while maintaining good relationships?\n\nAny templates or approaches that have worked well for you?"
    ];

    for (let day = 1; day <= days; day++) {
      // Twitter posts
      for (let i = 0; i < this.defaultFrequency.twitter; i++) {
        dummyContent.push({
          day,
          platform: 'twitter',
          content: twitterPosts[i % twitterPosts.length],
          scheduledTime: i === 0 ? '10:00 AM' : '8:00 PM',
          postType: 'post'
        });
      }

      // LinkedIn posts  
      for (let i = 0; i < this.defaultFrequency.linkedin; i++) {
        dummyContent.push({
          day,
          platform: 'linkedin', 
          content: linkedinPosts[i % linkedinPosts.length],
          scheduledTime: i === 0 ? '2:00 PM' : '9:30 PM',
          postType: 'post'
        });
      }

      // Reddit posts
      for (let i = 0; i < this.defaultFrequency.reddit; i++) {
        dummyContent.push({
          day,
          platform: 'reddit',
          content: redditPosts[i % redditPosts.length], 
          scheduledTime: '6:00 PM',
          postType: 'post'
        });
      }
    }

    return dummyContent;
  }

  async generateContentPlan(
    analysis: WebsiteAnalysis, 
    days: number = 7,
    frequency: Partial<ChannelFrequency> = {}
  ): Promise<ContentPlanItem[]> {
    if (this.isTestMode()) {
      console.log("🧪 Test mode: Using dummy content plan");
      return this.getDummyContentPlan(analysis, days);
    }

    const actualFrequency = { ...this.defaultFrequency, ...frequency };
    const contentPlan: ContentPlanItem[] = [];

    for (let day = 1; day <= days; day++) {
      // Generate LinkedIn posts
      for (let i = 0; i < actualFrequency.linkedin; i++) {
        const linkedInPost = await this.generateLinkedInPost(analysis, day, i);
        contentPlan.push({
          day,
          platform: 'linkedin',
          content: linkedInPost,
          scheduledTime: i === 0 ? '2:00 PM' : '9:30 PM',
          postType: 'post'
        });
      }

      // Generate Twitter posts
      for (let i = 0; i < actualFrequency.twitter; i++) {
        const twitterPost = await this.generateTwitterPost(analysis, day, i);
        contentPlan.push({
          day,
          platform: 'twitter',
          content: twitterPost,
          scheduledTime: i === 0 ? '10:00 AM' : '8:00 PM',
          postType: 'post'
        });
      }

      // Generate Reddit posts
      for (let i = 0; i < actualFrequency.reddit; i++) {
        const redditPost = await this.generateRedditPost(analysis, day, i);
        contentPlan.push({
          day,
          platform: 'reddit',
          content: redditPost,
          scheduledTime: '6:00 PM',
          postType: 'post'
        });
      }
    }

    return contentPlan;
  }

  private async generateLinkedInPost(analysis: WebsiteAnalysis, day: number, postIndex: number): Promise<string> {
    const prompt = `
      Create a professional LinkedIn post for day ${day} (post ${postIndex + 1}) based on this analysis:
      
      Keywords: ${analysis.keywords.join(', ')}
      Pain Points: ${analysis.painPoints.join(', ')}
      Target Persona: ${analysis.userPersona.name} - ${analysis.userPersona.role}
      
      Create a LinkedIn post that:
      1. Addresses one of the pain points
      2. Provides value or insight
      3. Uses a professional, engaging tone
      4. Includes a hook, story/insight, and call to action
      5. Is 150-300 words
      6. Uses relevant hashtags
      
      Make it authentic and valuable, not salesy.
    `;

    return await this.generateContent(prompt);
  }

  private async generateTwitterPost(analysis: WebsiteAnalysis, day: number, postIndex: number): Promise<string> {
    const prompt = `
      Create a Twitter post for day ${day} (post ${postIndex + 1}) based on this analysis:
      
      Keywords: ${analysis.keywords.join(', ')}
      Pain Points: ${analysis.painPoints.join(', ')}
      Target Persona: ${analysis.userPersona.name} - ${analysis.userPersona.role}
      
      Create a Twitter post that:
      1. Is under 280 characters
      2. Addresses a pain point or provides a quick tip
      3. Uses engaging, conversational tone
      4. Includes relevant hashtags
      5. Has a clear value proposition
      
      ${postIndex === 0 ? 'Make this a morning motivation/tip post' : 'Make this an evening insight/reflection post'}
    `;

    return await this.generateContent(prompt);
  }

  private async generateRedditPost(analysis: WebsiteAnalysis, day: number, postIndex: number): Promise<string> {
    const prompt = `
      Create a Reddit post for day ${day} based on this analysis:
      
      Keywords: ${analysis.keywords.join(', ')}
      Pain Points: ${analysis.painPoints.join(', ')}
      Target Persona: ${analysis.userPersona.name} - ${analysis.userPersona.role}
      
      Create a Reddit post that:
      1. Starts with an engaging title (question or discussion starter)
      2. Includes authentic post content that encourages discussion
      3. Addresses a real problem the community faces
      4. Sounds genuine and community-focused, not promotional
      5. Asks for community input or shares experience
      
      Format as:
      TITLE: [The post title]
      
      CONTENT: [The post content]
      
      Make it feel like a genuine community member seeking advice or sharing insights.
    `;

    return await this.generateContent(prompt);
  }

  private async generateContent(prompt: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a social media content expert. Create engaging, platform-appropriate content that provides real value to the audience."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 500,
      });

      return response.choices[0].message.content || '';
    } catch (error: any) {
      throw new Error(`Content generation failed: ${error?.message || 'Unknown error'}`);
    }
  }
}

export const contentGenerator = new ContentGenerator();
