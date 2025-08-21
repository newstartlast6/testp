import { Card } from "@/components/ui/card";
import { MessageCircle, Repeat2, Heart, Share } from "lucide-react";

interface TwitterCardProps {
  content: string;
  scheduledTime: string;
}

export default function TwitterCard({ content, scheduledTime }: TwitterCardProps) {
  // Calculate character count
  const characterCount = content.length;
  const maxChars = 280;

  // Generate mock engagement numbers
  const mockEngagement = {
    comments: Math.floor(Math.random() * 20) + 5,
    retweets: Math.floor(Math.random() * 30) + 10,
    likes: Math.floor(Math.random() * 80) + 20,
  };

  return (
    <Card className="bg-black text-white relative overflow-hidden" data-testid="twitter-card">
      <div className="absolute top-0 right-0 w-16 h-16 bg-blue-400 rounded-bl-full opacity-20"></div>
      <div className="p-4">
        <div className="flex items-center mb-3">
          <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center mr-3">
            <span className="text-blue-400 text-lg">🐦</span>
          </div>
          <div>
            <h4 className="font-semibold text-sm">Twitter Post</h4>
            <p className="text-xs text-gray-400" data-testid="twitter-time">{scheduledTime}</p>
          </div>
          <div className="ml-auto text-xs text-gray-400" data-testid="twitter-char-count">
            {characterCount}/{maxChars}
          </div>
        </div>
        
        <div className="space-y-3">
          <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="twitter-content">
            {content}
          </p>
          
          <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-700">
            <div className="flex space-x-4">
              <span className="flex items-center">
                <MessageCircle className="w-4 h-4 mr-1" />
                {mockEngagement.comments}
              </span>
              <span className="flex items-center">
                <Repeat2 className="w-4 h-4 mr-1" />
                {mockEngagement.retweets}
              </span>
              <span className="flex items-center">
                <Heart className="w-4 h-4 mr-1" />
                {mockEngagement.likes}
              </span>
            </div>
            <span className="flex items-center">
              <Share className="w-4 h-4 mr-1" />
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
