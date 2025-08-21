import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type WebsiteAnalysis } from "@shared/schema";
import { Search, Check, Loader2 } from "lucide-react";

const formSchema = z.object({
  websiteUrl: z.string().url("Please provide a valid website URL"),
});

interface WebsiteAnalysisFormProps {
  onAnalysisComplete: (analysis: WebsiteAnalysis) => void;
}

export default function WebsiteAnalysisForm({ onAnalysisComplete }: WebsiteAnalysisFormProps) {
  const [progress, setProgress] = useState(0);
  const [progressSteps, setProgressSteps] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      websiteUrl: "",
    },
  });

  const analyzeWebsite = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const response = await apiRequest("POST", "/api/analyze-website", data);
      return response.json();
    },
    onMutate: () => {
      setProgress(0);
      setProgressSteps([]);
      
      // Simulate progress steps
      const steps = [
        "Fetching website content...",
        "Extracting keywords...",
        "Identifying pain points...",
        "Generating user persona...",
        "Finalizing analysis..."
      ];
      
      steps.forEach((step, index) => {
        setTimeout(() => {
          setProgressSteps(prev => [...prev, step]);
          setProgress((index + 1) * 20);
        }, index * 800);
      });
    },
    onSuccess: (result) => {
      if (result.success) {
        toast({
          title: "Analysis Complete!",
          description: result.message,
        });
        onAnalysisComplete(result.analysis);
        setProgress(100);
      } else {
        throw new Error(result.message);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze website",
        variant: "destructive",
      });
      setProgress(0);
      setProgressSteps([]);
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    analyzeWebsite.mutate(values);
  };

  return (
    <div className="mb-8">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Analyze Your Website</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Enter your website URL and we'll analyze your content, identify key opportunities, 
              and create a personalized marketing strategy across multiple channels.
            </p>
          </div>
          
          <div className="max-w-2xl mx-auto">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-4">
                <FormField
                  control={form.control}
                  name="websiteUrl"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          placeholder="https://yourwebsite.com"
                          {...field}
                          data-testid="input-website-url"
                          className="px-4 py-3 text-base"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  disabled={analyzeWebsite.isPending}
                  className="bg-brand-orange-500 hover:bg-brand-orange-600 px-8 py-3 font-semibold"
                  data-testid="button-analyze"
                >
                  {analyzeWebsite.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Analyze Website
                    </>
                  )}
                </Button>
              </form>
            </Form>
            
            {/* Progress Section */}
            {analyzeWebsite.isPending && (
              <div className="mt-6 bg-gray-50 rounded-lg p-4" data-testid="progress-section">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Analyzing your website...</span>
                  <span className="text-sm text-brand-orange-600">{progress}%</span>
                </div>
                <Progress value={progress} className="mb-3" />
                <div className="space-y-1">
                  {progressSteps.map((step, index) => (
                    <div key={index} className="flex items-center text-sm">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-gray-600">{step}</span>
                    </div>
                  ))}
                  {progressSteps.length < 5 && analyzeWebsite.isPending && (
                    <div className="flex items-center text-sm text-gray-400">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      <span>Processing...</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
