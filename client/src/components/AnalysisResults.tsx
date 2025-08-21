import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type WebsiteAnalysis } from "@shared/schema";
import { Key, AlertTriangle, Users } from "lucide-react";

interface AnalysisResultsProps {
  analysis: WebsiteAnalysis;
}

export default function AnalysisResults({ analysis }: AnalysisResultsProps) {
  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Keywords Card */}
        <Card className="shadow-lg" data-testid="card-keywords">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-brand-orange-100 rounded-lg flex items-center justify-center mr-3">
                <Key className="h-5 w-5 text-brand-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Key Keywords</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.keywords.map((keyword, index) => (
                <Badge 
                  key={index} 
                  variant="secondary" 
                  className="bg-brand-orange-50 text-brand-orange-700 hover:bg-brand-orange-100"
                  data-testid={`keyword-${index}`}
                >
                  {keyword}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pain Points Card */}
        <Card className="shadow-lg" data-testid="card-pain-points">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Pain Points</h3>
            </div>
            <ul className="space-y-2 text-gray-600">
              {analysis.painPoints.map((painPoint, index) => (
                <li key={index} className="flex items-start" data-testid={`pain-point-${index}`}>
                  <div className="w-2 h-2 bg-red-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span>{painPoint}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* User Persona Card */}
        <Card className="shadow-lg" data-testid="card-persona">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Target Persona</h3>
            </div>
            <div>
              <div className="flex items-center mb-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                  <Users className="h-6 w-6 text-gray-500" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900" data-testid="persona-name">
                    {analysis.userPersona.name}
                  </h4>
                  <p className="text-sm text-gray-600" data-testid="persona-role">
                    {analysis.userPersona.role}, {analysis.userPersona.age}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2" data-testid="persona-description">
                {analysis.userPersona.description}
              </p>
              <div className="text-xs text-gray-500">
                <div className="mb-1">
                  <span className="font-medium">Goals:</span> {analysis.userPersona.goals.join(', ')}
                </div>
                <div>
                  <span className="font-medium">Challenges:</span> {analysis.userPersona.challenges.join(', ')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
