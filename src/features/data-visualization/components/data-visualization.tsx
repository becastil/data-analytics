'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDataStore } from '@/store/data-store';
import { BarChart3, LineChart, PieChart, ScatterChart } from 'lucide-react';

// Dynamically import Plotly to avoid SSR issues
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

export function DataVisualization() {
  const { data, getNumericColumns, getCategoricalColumns } = useDataStore();
  const [chartType, setChartType] = useState<'bar' | 'line' | 'scatter' | 'pie'>('bar');
  
  const numericColumns = getNumericColumns();
  const categoricalColumns = getCategoricalColumns();
  const [selectedX, setSelectedX] = useState(categoricalColumns[0] || numericColumns[0]);
  const [selectedY, setSelectedY] = useState(numericColumns[0]);

  if (!data) return null;

  const chartTypes = [
    { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
    { value: 'line', label: 'Line Chart', icon: LineChart },
    { value: 'scatter', label: 'Scatter Plot', icon: ScatterChart },
    { value: 'pie', label: 'Pie Chart', icon: PieChart },
  ];

  const getPlotData = () => {
    if (!selectedX || !selectedY) return [];

    const xValues = data.objects.map((row) => row[selectedX]);
    const yValues = data.objects.map((row) => row[selectedY]);

    switch (chartType) {
      case 'pie':
        // For pie charts, aggregate data
        const aggregated = new Map();
        xValues.forEach((x, i) => {
          const y = yValues[i];
          if (aggregated.has(x)) {
            aggregated.set(x, aggregated.get(x) + (Number(y) || 0));
          } else {
            aggregated.set(x, Number(y) || 0);
          }
        });
        
        return [{
          type: 'pie',
          labels: Array.from(aggregated.keys()),
          values: Array.from(aggregated.values()),
          hoverinfo: 'label+percent',
          textinfo: 'value',
        }];
        
      default:
        return [{
          x: xValues,
          y: yValues,
          type: chartType as any,
          mode: chartType === 'scatter' ? 'markers' : undefined,
          marker: {
            color: 'rgb(59, 130, 246)',
            size: chartType === 'scatter' ? 8 : undefined,
          },
        }];
    }
  };

  const plotLayout = {
    title: `${selectedY} by ${selectedX}`,
    xaxis: { title: selectedX },
    yaxis: { title: selectedY },
    autosize: true,
    margin: { l: 50, r: 50, t: 50, b: 50 },
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    font: { color: 'currentColor' },
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Chart Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Chart Type</label>
            <div className="flex gap-2 flex-wrap">
              {chartTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <Button
                    key={type.value}
                    variant={chartType === type.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setChartType(type.value as any)}
                    className="gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {type.label}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                X-Axis {chartType === 'pie' ? '(Labels)' : ''}
              </label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedX}
                onChange={(e) => setSelectedX(e.target.value)}
              >
                {[...categoricalColumns, ...numericColumns].map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Y-Axis {chartType === 'pie' ? '(Values)' : ''}
              </label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedY}
                onChange={(e) => setSelectedY(e.target.value)}
              >
                {numericColumns.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="h-[500px]">
            <Plot
              data={getPlotData()}
              layout={plotLayout}
              config={{
                responsive: true,
                displayModeBar: true,
                displaylogo: false,
                toImageButtonOptions: {
                  format: 'png',
                  filename: 'chart',
                  height: 500,
                  width: 700,
                  scale: 1,
                },
              }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}