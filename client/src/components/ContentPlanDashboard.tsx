import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type WebsiteAnalysis, type ContentPlan } from "@shared/schema";
import TwitterCard from "@/components/platform-cards/TwitterCard";
import LinkedInCard from "@/components/platform-cards/LinkedInCard";
import RedditCard from "@/components/platform-cards/RedditCard";
import { ArrowRight, Calendar, FileText, Download, Save, CalendarDays } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface ContentPlanDashboardProps {
  analysis: WebsiteAnalysis;
}

interface ChannelFrequency {
  linkedin: number;
  twitter: number;
  reddit: number;
}

export default function ContentPlanDashboard({ analysis }: ContentPlanDashboardProps) {
  const [selectedDay, setSelectedDay] = useState(1);
  const [frequency, setFrequency] = useState<ChannelFrequency>({
    linkedin: 2,
    twitter: 2,
    reddit: 1
  });

  const { toast } = useToast();

  // Generate content plan
  const generateContentPlan = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/generate-content-plan", {
        analysisId: analysis.id,
        days: 7,
        frequency
      });
      return response.json();
    },
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["/api/content-plans", analysis.id] });
        toast({
          title: "Content Plan Generated!",
          description: result.message,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate content plan",
        variant: "destructive",
      });
    },
  });

  // Get content plans
  const { data: contentPlansData, isLoading } = useQuery({
    queryKey: ["/api/content-plans", analysis.id],
    enabled: !!analysis.id,
  });

  const contentPlans: ContentPlan[] = (contentPlansData as any)?.contentPlans || [];

  // Auto-generate content plan on mount if none exists
  useEffect(() => {
    if (analysis.id && contentPlans.length === 0 && !isLoading && !generateContentPlan.isPending) {
      generateContentPlan.mutate();
    }
  }, [analysis.id, contentPlans.length, isLoading]);

  // Get plans for selected day
  const dayPlans = contentPlans.filter(plan => plan.day === selectedDay);

  // Group plans by platform
  const plansByPlatform = {
    twitter: dayPlans.filter(plan => plan.platform === 'twitter'),
    linkedin: dayPlans.filter(plan => plan.platform === 'linkedin'),
    reddit: dayPlans.filter(plan => plan.platform === 'reddit')
  };

  const totalPosts = dayPlans.length;

  return (
    <Card className="shadow-lg">
      <CardContent className="p-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">30-Day Content Plan</h2>
            <p className="text-gray-600">Your personalized social media strategy across all channels</p>
          </div>
          
          {/* Channel Frequency Controls */}
          <div className="mt-4 lg:mt-0">
            <div className="flex flex-wrap gap-4">
              <div className="bg-gray-50 rounded-lg px-4 py-2">
                <div className="flex items-center">
                  <span className="text-blue-600 mr-2">💼</span>
                  <span className="text-sm text-gray-600 mr-2">LinkedIn:</span>
                  <Select 
                    value={frequency.linkedin.toString()} 
                    onValueChange={(value) => setFrequency(prev => ({ ...prev, linkedin: parseInt(value) }))}
                  >
                    <SelectTrigger className="w-20 h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1x/day</SelectItem>
                      <SelectItem value="2">2x/day</SelectItem>
                      <SelectItem value="3">3x/day</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg px-4 py-2">
                <div className="flex items-center">
                  <span className="text-blue-400 mr-2">🐦</span>
                  <span className="text-sm text-gray-600 mr-2">Twitter:</span>
                  <Select 
                    value={frequency.twitter.toString()} 
                    onValueChange={(value) => setFrequency(prev => ({ ...prev, twitter: parseInt(value) }))}
                  >
                    <SelectTrigger className="w-20 h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1x/day</SelectItem>
                      <SelectItem value="2">2x/day</SelectItem>
                      <SelectItem value="3">3x/day</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg px-4 py-2">
                <div className="flex items-center">
                  <span className="text-red-500 mr-2">🔴</span>
                  <span className="text-sm text-gray-600 mr-2">Reddit:</span>
                  <Select 
                    value={frequency.reddit.toString()} 
                    onValueChange={(value) => setFrequency(prev => ({ ...prev, reddit: parseInt(value) }))}
                  >
                    <SelectTrigger className="w-20 h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1x/day</SelectItem>
                      <SelectItem value="2">2x/day</SelectItem>
                      <SelectItem value="3">Every 2 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Navigation */}
        <div className="flex overflow-x-auto pb-4 mb-8">
          <div className="flex space-x-2 min-w-max">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <Button
                key={day}
                variant={selectedDay === day ? "default" : "outline"}
                onClick={() => setSelectedDay(day)}
                className={`whitespace-nowrap ${
                  selectedDay === day 
                    ? "bg-brand-orange-500 hover:bg-brand-orange-600 text-white" 
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                data-testid={`button-day-${day}`}
              >
                Day {day} {day === 1 ? "- Today" : ""}
              </Button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {(isLoading || generateContentPlan.isPending) && (
          <div className="space-y-6">
            <div className="flex items-center mb-4">
              <Skeleton className="w-8 h-8 rounded-full mr-3" />
              <Skeleton className="h-6 w-32" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-64 rounded-lg" />
              ))}
            </div>
          </div>
        )}

        {/* Daily Content Grid */}
        {!isLoading && !generateContentPlan.isPending && contentPlans.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-brand-orange-500 text-white rounded-full flex items-center justify-center mr-3">
                <span className="text-sm font-bold">{selectedDay}</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Day {selectedDay} - {selectedDay === 1 ? "Today" : `Monday`}
              </h3>
              <span className="ml-auto text-sm text-gray-500">
                {totalPosts} posts scheduled
              </span>
            </div>

            {/* Content Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="content-cards-grid">
              {plansByPlatform.twitter.map((plan, index) => (
                <TwitterCard key={`twitter-${index}`} content={plan.content} scheduledTime={plan.scheduledTime} />
              ))}
              {plansByPlatform.linkedin.map((plan, index) => (
                <LinkedInCard key={`linkedin-${index}`} content={plan.content} scheduledTime={plan.scheduledTime} />
              ))}
              {plansByPlatform.reddit.map((plan, index) => (
                <RedditCard key={`reddit-${index}`} content={plan.content} scheduledTime={plan.scheduledTime} />
              ))}
            </div>

            {/* View More Days */}
            <div className="text-center pt-8">
              <Button 
                variant="outline"
                className="bg-brand-orange-100 text-brand-orange-700 hover:bg-brand-orange-200 border-brand-orange-200"
                data-testid="button-view-more"
              >
                View Next 7 Days
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Export & Actions */}
        <div className="mt-8 bg-gray-50 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div className="mb-4 sm:mb-0">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Export Your Content Plan</h3>
              <p className="text-gray-600">Download or integrate with your favorite tools</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200" data-testid="button-export-csv">
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
              <Button variant="outline" className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200" data-testid="button-save-drive">
                <Save className="mr-2 h-4 w-4" />
                Save to Drive
              </Button>
              <Button variant="outline" className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200" data-testid="button-add-calendar">
                <CalendarDays className="mr-2 h-4 w-4" />
                Add to Calendar
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
