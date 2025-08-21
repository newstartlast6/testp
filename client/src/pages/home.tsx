import { useState } from "react";
import WebsiteAnalysisForm from "@/components/WebsiteAnalysisForm";
import AnalysisResults from "@/components/AnalysisResults";
import ContentPlanDashboard from "@/components/ContentPlanDashboard";
import { type WebsiteAnalysis } from "@shared/schema";
import { BarChart3 } from "lucide-react";

export default function Home() {
  const [analysis, setAnalysis] = useState<WebsiteAnalysis | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-orange-500 to-brand-orange-600 rounded-xl flex items-center justify-center">
                <BarChart3 className="text-white h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MarketPlan AI</h1>
                <p className="text-xs text-gray-500">Smart Content Strategy Generator</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-gray-600 hover:text-brand-orange-600 transition-colors">Features</a>
              <a href="#" className="text-gray-600 hover:text-brand-orange-600 transition-colors">Pricing</a>
              <button className="bg-brand-orange-500 hover:bg-brand-orange-600 text-white px-4 py-2 rounded-lg transition-colors">
                Get Started
              </button>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Website Analysis Form */}
        <WebsiteAnalysisForm onAnalysisComplete={setAnalysis} />

        {/* Analysis Results */}
        {analysis && (
          <>
            <AnalysisResults analysis={analysis} />
            <ContentPlanDashboard analysis={analysis} />
          </>
        )}
      </div>
    </div>
  );
}
