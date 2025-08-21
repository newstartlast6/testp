import { Card } from "@/components/ui/card";
import { ArrowUp, ArrowDown, MessageCircle, Share2, Bookmark } from "lucide-react";

interface RedditCardProps {
  content: string;
  scheduledTime: string;
}

export default function RedditCard({ content, scheduledTime }: RedditCardProps) {
  // Generate mock engagement numbers
  const mockEngagement = {
    upvotes: Math.floor(Math.random() * 200) + 50,
    comments: Math.floor(Math.random() * 60) + 20,
  };

  // Parse Reddit content (assuming format: TITLE: ... CONTENT: ...)
  const titleMatch = content.match(/TITLE:\s*(.*?)(?:\n|$)/);
  const contentMatch = content.match(/CONTENT:\s*([\s\S]*)/);
  
  const title = titleMatch ? titleMatch[1].trim() : content.split('\n')[0];
  const bodyContent = contentMatch ? contentMatch[1].trim() : content.replace(/TITLE:.*?\n/, '').trim();

  // Extract subreddit from context or use default
  const subreddit = "r/ProjectManagement";

  return (
    <Card className="bg-white border border-gray-200 relative" data-testid="reddit-card">
      <div className="absolute top-0 right-0 w-16 h-16 bg-red-500 rounded-bl-full opacity-10"></div>
      <div className="p-4">
        <div className="flex items-center mb-3">
          <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center mr-3">
            <span className="text-white text-lg">🔴</span>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-gray-900">Reddit Post</h4>
            <p className="text-xs text-gray-500" data-testid="reddit-time">
              {subreddit} • {scheduledTime}
            </p>
          </div>
        </div>
        
        <div className="flex">
          {/* Upvote section */}
          <div className="flex flex-col items-center mr-3">
            <ArrowUp className="w-4 h-4 text-gray-400 hover:text-red-500 cursor-pointer" />
            <span className="text-sm font-medium text-gray-600 my-1" data-testid="reddit-upvotes">
              {mockEngagement.upvotes}
            </span>
            <ArrowDown className="w-4 h-4 text-gray-400 hover:text-blue-500 cursor-pointer" />
          </div>
          
          <div className="flex-1">
            <h5 className="font-semibold text-gray-900 mb-2 text-sm" data-testid="reddit-title">
              {title}
            </h5>
            <p className="text-sm text-gray-700 leading-relaxed mb-3 whitespace-pre-wrap" data-testid="reddit-content">
              {bodyContent}
            </p>
            <div className="flex items-center text-xs text-gray-500 space-x-3">
              <span className="flex items-center">
                <MessageCircle className="w-4 h-4 mr-1" />
                {mockEngagement.comments} comments
              </span>
              <span className="flex items-center cursor-pointer hover:text-gray-700">
                <Share2 className="w-4 h-4 mr-1" />
                Share
              </span>
              <span className="flex items-center cursor-pointer hover:text-gray-700">
                <Bookmark className="w-4 h-4 mr-1" />
                Save
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
