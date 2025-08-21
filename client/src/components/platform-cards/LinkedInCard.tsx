import { Card } from "@/components/ui/card";
import { ThumbsUp, MessageCircle, Share2 } from "lucide-react";

interface LinkedInCardProps {
  content: string;
  scheduledTime: string;
}

export default function LinkedInCard({ content, scheduledTime }: LinkedInCardProps) {
  // Generate mock engagement numbers
  const mockEngagement = {
    likes: Math.floor(Math.random() * 50) + 15,
    comments: Math.floor(Math.random() * 15) + 3,
    shares: Math.floor(Math.random() * 10) + 2,
  };

  // Split content to find potential key insights
  const lines = content.split('\n').filter(line => line.trim());
  const hasInsight = lines.some(line => line.includes('Key Insight:') || line.includes('Insight:'));

  return (
    <Card className="bg-white border border-gray-200 relative" data-testid="linkedin-card">
      <div className="absolute top-0 right-0 w-16 h-16 bg-blue-600 rounded-bl-full opacity-10"></div>
      <div className="p-4">
        <div className="flex items-center mb-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
            <span className="text-white text-lg">💼</span>
          </div>
          <div>
            <h4 className="font-semibold text-sm text-gray-900">LinkedIn Post</h4>
            <p className="text-xs text-gray-500" data-testid="linkedin-time">{scheduledTime}</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap" data-testid="linkedin-content">
            {content}
          </div>
          
          {hasInsight && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-600 font-medium mb-1">Key Insight:</p>
              <p className="text-xs text-gray-600">
                Transparency isn't just nice to have—it's a competitive advantage.
              </p>
            </div>
          )}
          
          <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
            <div className="flex space-x-4">
              <span className="flex items-center">
                <ThumbsUp className="w-4 h-4 mr-1" />
                {mockEngagement.likes}
              </span>
              <span className="flex items-center">
                <MessageCircle className="w-4 h-4 mr-1" />
                {mockEngagement.comments}
              </span>
              <span className="flex items-center">
                <Share2 className="w-4 h-4 mr-1" />
                {mockEngagement.shares}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
