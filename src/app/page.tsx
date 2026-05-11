'use client';

import { useState } from 'react';
import { FileUpload } from '@/features/csv-upload/components/file-upload';
import { DataVisualization } from '@/features/data-visualization/components/data-visualization';
import { AIInsights } from '@/features/ai-insights/components/ai-insights';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { useDataStore } from '@/store/data-store';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Brain, FileSpreadsheet, Table } from 'lucide-react';

export default function HomePage() {
  const { data, hasData } = useDataStore();
  const [activeTab, setActiveTab] = useState('upload');

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              CSV Data Visualizer
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload your CSV files and transform raw data into beautiful visualizations with AI-powered insights
            </p>
          </div>

          <Card className="shadow-xl border-0 bg-card/95 backdrop-blur">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 h-14">
                <TabsTrigger value="upload" className="gap-2">
                  <FileSpreadsheet className="h-4 w-4" />
                  Upload
                </TabsTrigger>
                <TabsTrigger value="data" disabled={!hasData} className="gap-2">
                  <Table className="h-4 w-4" />
                  Data View
                </TabsTrigger>
                <TabsTrigger value="visualize" disabled={!hasData} className="gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Visualize
                </TabsTrigger>
                <TabsTrigger value="insights" disabled={!hasData} className="gap-2">
                  <Brain className="h-4 w-4" />
                  AI Insights
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="mt-6">
                <FileUpload onUploadComplete={() => setActiveTab('data')} />
              </TabsContent>

              <TabsContent value="data" className="mt-6">
                {hasData && (
                  <div className="space-y-4">
                    <h2 className="text-2xl font-semibold">Data Preview</h2>
                    <div className="rounded-lg border overflow-auto max-h-[600px]">
                      <table className="w-full">
                        <thead className="bg-muted sticky top-0">
                          <tr>
                            {data?.headers?.map((header, index) => (
                              <th key={index} className="px-4 py-2 text-left font-medium">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {data?.rows?.slice(0, 100).map((row, rowIndex) => (
                            <tr key={rowIndex} className="border-t hover:bg-muted/50">
                              {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-4 py-2">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {data?.rows?.length > 100 && (
                      <p className="text-sm text-muted-foreground">
                        Showing first 100 rows of {data.rows.length} total rows
                      </p>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="visualize" className="mt-6">
                {hasData && <DataVisualization />}
              </TabsContent>

              <TabsContent value="insights" className="mt-6">
                {hasData && <AIInsights />}
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}