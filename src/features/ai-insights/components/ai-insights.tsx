'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDataStore } from '@/store/data-store';
import { Brain, Sparkles, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AIInsight {
  type: 'summary' | 'pattern' | 'anomaly' | 'recommendation';
  title: string;
  description: string;
  confidence?: number;
}

export function AIInsights() {
  const { data } = useDataStore();
  const [insights, setInsights] = useState<AIInsight[]>([]);

  const generateInsightsMutation = useMutation({
    mutationFn: async () => {
      // Prepare data summary for AI analysis
      const dataSummary = {
        columns: data?.headers || [],
        rowCount: data?.rows.length || 0,
        sampleData: data?.objects.slice(0, 10) || [],
        columnTypes: Array.from(useDataStore.getState().getColumnTypes()),
      };

      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataSummary }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate insights');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setInsights(data.insights);
      toast.success('AI insights generated successfully');
    },
    onError: (error) => {
      console.error('Error generating insights:', error);
      toast.error('Failed to generate insights. Please try again.');
    },
  });

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'summary':
        return <Brain className="h-5 w-5" />;
      case 'pattern':
        return <TrendingUp className="h-5 w-5" />;
      case 'anomaly':
        return <AlertCircle className="h-5 w-5" />;
      case 'recommendation':
        return <Sparkles className="h-5 w-5" />;
      default:
        return <Brain className="h-5 w-5" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'summary':
        return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30';
      case 'pattern':
        return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30';
      case 'anomaly':
        return 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30';
      case 'recommendation':
        return 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30';
      default:
        return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/30';
    }
  };

  // Demo insights for now (replace with actual AI integration)
  const generateDemoInsights = () => {
    const demoInsights: AIInsight[] = [
      {
        type: 'summary',
        title: 'Data Overview',
        description: `Your dataset contains ${data?.rows.length || 0} rows and ${
          data?.headers.length || 0
        } columns. The data appears to be well-structured with consistent formatting.`,
        confidence: 0.95,
      },
      {
        type: 'pattern',
        title: 'Trend Detected',
        description: 'There appears to be a positive correlation between the first two numeric columns in your dataset.',
        confidence: 0.78,
      },
      {
        type: 'anomaly',
        title: 'Potential Outliers',
        description: 'Several data points appear to be statistical outliers and may warrant further investigation.',
        confidence: 0.82,
      },
      {
        type: 'recommendation',
        title: 'Visualization Suggestion',
        description: 'Consider using a scatter plot to visualize the relationship between your numeric variables.',
        confidence: 0.91,
      },
    ];
    
    setInsights(demoInsights);
    toast.success('Demo insights generated');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-6 w-6" />
            AI-Powered Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Let AI analyze your data to discover patterns, anomalies, and actionable insights.
            </p>
            
            <div className="flex gap-2">
              <Button
                onClick={() => generateDemoInsights()}
                disabled={generateInsightsMutation.isPending}
              >
                {generateInsightsMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Insights
                  </>
                )}
              </Button>
              
              {insights.length > 0 && (
                <Button variant="outline" onClick={() => setInsights([])}>
                  Clear Insights
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {insights.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {insights.map((insight, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`rounded-lg p-2 ${getInsightColor(insight.type)}`}>
                      {getInsightIcon(insight.type)}
                    </div>
                    <div>
                      <h3 className="font-semibold">{insight.title}</h3>
                      <p className="text-xs text-muted-foreground capitalize">{insight.type}</p>
                    </div>
                  </div>
                  {insight.confidence && (
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Confidence</p>
                      <p className="text-sm font-semibold">
                        {Math.round(insight.confidence * 100)}%
                      </p>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {insights.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <Brain className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Insights Yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Click "Generate Insights" to analyze your data and discover meaningful patterns
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}