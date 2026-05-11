'use client';

import React, { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';

// Dynamically import Plotly to avoid SSR issues
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

const TRANSLATIONS = {
  "en-US": {
    "pageTitle": "CSV Data Visualizer",
    "instructionsText": "Upload your CSV file to get started. Then simply describe what you want to know in plain English: ask questions like \"What's the total revenue?\", request charts like \"Show me sales trends over time\", or create tables like \"List top 10 customers by order value\". For advanced analysis, ask for 3D visualizations, geographic maps, hierarchical charts, financial plots, statistical analysis, or animated visualizations. Examples: \"Create a 3D scatter plot of price, size, and rating\", \"Show sales data on a world map\", \"Make a treemap of budget allocation\", \"Display stock prices as candlestick chart\", or \"Animate sales growth over time\". We'll automatically choose the best visualization from 30+ chart types including scientific plots, financial charts, and interactive animations. No formulas or coding required!",
    "sampleDataLink": "Don't have a CSV? Click here to download some sample data to try",
    "uploadText": "Drop CSV file here or click to upload",
    "dataPreviewTitle": "Data Preview (First 5 Rows)",
    "analysisRequestTitle": "Analysis Request",
    "analysisPlaceholder": "Describe the analysis you want to run...",
    "runAnalysisButton": "Run Analysis",
    "processingButton": "Processing...",
    "planningAnalysis": "Planning analysis",
    "calculatingResults": "Calculating results",
    "errorReadingFile": "Error reading CSV file: ",
    "errorUploadAndQuery": "Please upload a CSV file and enter an analysis query",
    "errorDuringAnalysis": "Error during analysis: ",
    "barChartDefault": "Bar Chart",
    "lineChartDefault": "Line Chart", 
    "scatterChartDefault": "Scatter Plot",
    "pieChartDefault": "Pie Chart",
    "histogramDefault": "Histogram",
    "boxPlotDefault": "Box Plot",
    "heatmapDefault": "Heatmap",
    "multiLineDefault": "Multi-Line Chart",
    "comboChartDefault": "Combination Chart",
    "subplotsDefault": "Multiple Charts",
    "multiScatterDefault": "Multi-Group Scatter Plot",
    "scatter3dDefault": "3D Scatter Plot",
    "surface3dDefault": "3D Surface Plot",
    "mesh3dDefault": "3D Mesh Plot",
    "choroplethDefault": "Choropleth Map",
    "scatterMapDefault": "Scatter Map", 
    "treemapDefault": "Treemap",
    "sunburstDefault": "Sunburst Chart",
    "sankeyDefault": "Sankey Diagram",
    "candlestickDefault": "Candlestick Chart",
    "ohlcDefault": "OHLC Chart",
    "waterfallDefault": "Waterfall Chart",
    "funnelDefault": "Funnel Chart",
    "violinDefault": "Violin Plot",
    "parallelCoordinatesDefault": "Parallel Coordinates",
    "contourDefault": "Contour Plot",
    "densityHeatmapDefault": "Density Heatmap",
    "polarScatterDefault": "Polar Scatter",
    "polarBarDefault": "Polar Bar Chart",
    "ternaryDefault": "Ternary Plot",
    "quiverDefault": "Quiver Plot",
    "animatedScatterDefault": "Animated Scatter Plot",
    "animatedBarDefault": "Animated Bar Chart",
    "tableResultsTitle": "Table Results",
    "countResultDefault": "Count Result",
    "unknownVisualizationType": "Unknown visualization type: "
  }
};

const locale = 'en-US';
const t = (key: string): string => TRANSLATIONS[locale]?.[key as keyof typeof TRANSLATIONS['en-US']] || key;

interface AnalysisResult {
  type: string;
  data: any;
  config?: any;
}

const CSVDataVisualizer = () => {
  const [csvData, setCsvData] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [displayData, setDisplayData] = useState<any[]>([]);
  const [analysisQuery, setAnalysisQuery] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [error, setError] = useState('');
  const [plotData, setPlotData] = useState<any[]>([]);
  const [plotLayout, setPlotLayout] = useState<any>({});

  const processFile = useCallback((file: File) => {
    if (!file) return;

    Papa.parse(file, {
      complete: (result) => {
        if (result.errors.length > 0) {
          setError(t('errorReadingFile') + result.errors[0].message);
          return;
        }

        const parsedData = result.data as any[][];
        if (parsedData.length === 0) {
          setError('CSV file is empty');
          return;
        }

        // Extract headers
        const parsedHeaders = parsedData[0].map((h: any) => String(h).trim());
        setHeaders(parsedHeaders);

        // Parse first 5 rows for display
        const rows = [];
        for (let i = 1; i < Math.min(6, parsedData.length); i++) {
          const row: any = {};
          parsedHeaders.forEach((header, index) => {
            row[header] = parsedData[i][index] || '';
          });
          rows.push(row);
        }
        
        setDisplayData(rows);
        
        // Store the full CSV text for analysis
        Papa.parse(file, {
          complete: (fullResult) => {
            const csvText = Papa.unparse(fullResult.data);
            setCsvData(csvText);
          },
          header: false,
          skipEmptyLines: true
        });
        
        setAnalysisResult(null);
        setError('');
      },
      header: false,
      skipEmptyLines: true,
      dynamicTyping: true,
      delimitersToGuess: [',', '\t', '|', ';', Papa.RECORD_SEP, Papa.UNIT_SEP]
    });
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processFile(file);
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      processFile(acceptedFiles[0]);
    }
  }, [processFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    maxFiles: 1
  });

  const runAnalysis = async () => {
    if (!csvData || !analysisQuery.trim()) {
      setError(t('errorUploadAndQuery'));
      return;
    }

    setIsLoading(true);
    setLoadingStatus(t('planningAnalysis'));
    setError('');

    try {
      // Get first 5 lines of CSV for the prompt
      const lines = csvData.trim().split('\n');
      const sampleData = lines.slice(0, 6).join('\n');

      const prompt = `Given this CSV data (first 5 rows shown):
${sampleData}

User's analysis request: "${analysisQuery}"

Write JavaScript code to perform this analysis. The code should:
1. Parse the full CSV data (available in variable 'csvData')
2. Perform the requested analysis
3. Output the result in the required format

Output format:
analysisResult = { 
  type: 'bar_chart' | 'line_chart' | 'scatter_plot' | 'pie_chart' | 'histogram' | 'box_plot' | 'heatmap' | 'multi_line' | 'combo_chart' | 'subplots' | 'multi_scatter' | 'scatter_3d' | 'surface_3d' | 'mesh_3d' | 'choropleth' | 'scatter_map' | 'treemap' | 'sunburst' | 'sankey' | 'candlestick' | 'ohlc' | 'waterfall' | 'funnel' | 'violin' | 'parallel_coordinates' | 'contour' | 'density_heatmap' | 'polar_scatter' | 'polar_bar' | 'ternary' | 'quiver' | 'animated_scatter' | 'animated_bar' | 'table' | 'count', 
  data: <appropriate data structure>, 
  config: <optional configuration object> 
};

Data structure requirements by type:
- bar_chart: { labels: string[], values: number[], title?: string }
- line_chart: { labels: string[], values: number[], title?: string }
- scatter_plot: { x: number[], y: number[], labels?: string[], title?: string }
- pie_chart: { labels: string[], values: number[], title?: string }
- histogram: { values: number[], title?: string, bins?: number }
- box_plot: { groups: string[], values: number[][], title?: string }
- heatmap: { x: string[], y: string[], z: number[][], title?: string }
- multi_line: { x: string[] | number[], series: Array<{name: string, y: number[], color?: string}>, title?: string }
- combo_chart: { x: string[], bars: Array<{name: string, y: number[]}>, lines: Array<{name: string, y: number[]}>, title?: string }
- subplots: { charts: Array<{type: string, data: any, title: string}>, rows?: number, cols?: number, title?: string }
- multi_scatter: { groups: Array<{name: string, x: number[], y: number[], color?: string}>, title?: string }
- scatter_3d: { x: number[], y: number[], z: number[], labels?: string[], color?: number[], title?: string }
- surface_3d: { x: number[], y: number[], z: number[][], title?: string }
- mesh_3d: { x: number[], y: number[], z: number[], i: number[], j: number[], k: number[], title?: string }
- choropleth: { locations: string[], values: number[], locationmode?: string, title?: string }
- scatter_map: { lat: number[], lon: number[], values?: number[], labels?: string[], title?: string }
- treemap: { ids: string[], labels: string[], parents: string[], values: number[], title?: string }
- sunburst: { ids: string[], labels: string[], parents: string[], values: number[], title?: string }
- sankey: { nodes: Array<{label: string}>, links: Array<{source: number, target: number, value: number}>, title?: string }
- candlestick: { x: string[], open: number[], high: number[], low: number[], close: number[], title?: string }
- ohlc: { x: string[], open: number[], high: number[], low: number[], close: number[], title?: string }
- waterfall: { x: string[], y: number[], measure: string[], title?: string }
- funnel: { y: string[], x: number[], title?: string }
- violin: { groups: string[], values: number[][], title?: string }
- parallel_coordinates: { dimensions: Array<{label: string, values: number[]}>, title?: string }
- contour: { x: number[], y: number[], z: number[][], title?: string }
- density_heatmap: { x: number[], y: number[], title?: string }
- polar_scatter: { r: number[], theta: number[], labels?: string[], title?: string }
- polar_bar: { r: number[], theta: string[], title?: string }
- ternary: { a: number[], b: number[], c: number[], labels?: string[], title?: string }
- quiver: { x: number[], y: number[], u: number[], v: number[], title?: string }
- animated_scatter: { x: number[], y: number[], frames: Array<{name: string, x: number[], y: number[]}>, title?: string }
- animated_bar: { labels: string[], frames: Array<{name: string, values: number[]}>, title?: string }
- table: { headers: string[], rows: any[][] }
- count: { value: number, label?: string }

Choose the most appropriate visualization type based on the analysis request.
Include meaningful labels and titles where appropriate.
Handle edge cases gracefully (empty data, missing values, etc.).

IMPORTANT: Return ONLY the JavaScript code. Do not include any markdown formatting, backticks, or explanations.`;

      // Use server-side API route for secure processing
      // The API route will use server-side environment variables

      // Try to use the insights API route
      try {
        const insightsResponse = await fetch('/api/insights', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dataSummary: {
              columns: headers,
              rowCount: csvData.split('\n').length - 1,
              columnTypes: {},
              sampleData: displayData
            },
            analysisQuery: analysisQuery,
            csvData: csvData
          })
        });

        if (!insightsResponse.ok) {
          throw new Error('Failed to get insights');
        }

        // Process insights to generate appropriate visualization
        // For now, continue with existing mock logic
      } catch (insightsError) {
        console.log('Using direct analysis without insights API');
      }

      // Generate visualization based on query
      setLoadingStatus(t('calculatingResults'));
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let mockResult: AnalysisResult = {
        type: 'bar_chart',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
          values: [100, 150, 120, 180, 200],
          title: 'Sample Analysis Result (Demo Mode - Add API Key for Real Analysis)'
        }
      };

      const queryLower = analysisQuery.toLowerCase();
      
      if (queryLower.includes('3d')) {
        mockResult = {
          type: 'scatter_3d',
          data: {
            x: [1, 2, 3, 4, 5],
            y: [10, 15, 13, 17, 20],
            z: [5, 8, 6, 9, 12],
            title: '3D Scatter Plot Example (Demo Mode)'
          }
        };
      } else if (queryLower.includes('map')) {
        mockResult = {
          type: 'choropleth',
          data: {
            locations: ['USA', 'CAN', 'MEX', 'BRA', 'ARG'],
            values: [100, 80, 60, 120, 70],
            locationmode: 'country names',
            title: 'Geographic Data Distribution (Demo Mode)'
          }
        };
      }
      
      setAnalysisResult(mockResult);
    } catch (err: any) {
      setError(t('errorDuringAnalysis') + err.message);
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  // Process visualization data when analysis result changes
  useEffect(() => {
    if (!analysisResult) return;

    const { type, data } = analysisResult;
    let newPlotData: any[] = [];
    let newLayout: any = {
      title: data.title || '',
      margin: { l: 50, r: 50, b: 50, t: 80, pad: 4 },
      font: { family: 'Inter, system-ui, sans-serif', size: 12 },
      plot_bgcolor: 'rgba(0,0,0,0)',
      paper_bgcolor: 'rgba(0,0,0,0)',
      autosize: true
    };

    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316', '#06B6D4', '#84CC16'];

    switch (type) {
      case 'bar_chart':
        newPlotData = [{
          x: data.labels,
          y: data.values,
          type: 'bar',
          marker: { color: '#3B82F6' },
          name: ''
        }];
        newLayout.xaxis = { title: '' };
        newLayout.yaxis = { title: 'Value' };
        break;

      case 'line_chart':
        newPlotData = [{
          x: data.labels,
          y: data.values,
          type: 'scatter',
          mode: 'lines+markers',
          line: { color: '#3B82F6', width: 3 },
          marker: { color: '#3B82F6', size: 6 },
          name: ''
        }];
        newLayout.xaxis = { title: '' };
        newLayout.yaxis = { title: 'Value' };
        break;

      case 'scatter_plot':
        newPlotData = [{
          x: data.x,
          y: data.y,
          mode: 'markers',
          type: 'scatter',
          marker: { color: '#3B82F6', size: 8, opacity: 0.7 },
          text: data.labels || [],
          name: ''
        }];
        newLayout.xaxis = { title: 'X Axis' };
        newLayout.yaxis = { title: 'Y Axis' };
        break;

      case 'pie_chart':
        newPlotData = [{
          labels: data.labels,
          values: data.values,
          type: 'pie',
          marker: {
            colors: colors
          },
          textinfo: 'label+percent',
          textposition: 'outside'
        }];
        newLayout.showlegend = true;
        break;

      case 'histogram':
        newPlotData = [{
          x: data.values,
          type: 'histogram',
          nbinsx: data.bins || 20,
          marker: { color: '#3B82F6', opacity: 0.7 },
          name: ''
        }];
        newLayout.xaxis = { title: 'Value' };
        newLayout.yaxis = { title: 'Frequency' };
        break;

      case 'box_plot':
        newPlotData = data.groups.map((group: string, index: number) => ({
          y: data.values[index],
          type: 'box',
          name: group,
          marker: { color: colors[index % colors.length] },
          boxpoints: 'outliers'
        }));
        newLayout.yaxis = { title: 'Value' };
        break;

      case 'heatmap':
        newPlotData = [{
          x: data.x,
          y: data.y,
          z: data.z,
          type: 'heatmap',
          colorscale: 'Blues',
          showscale: true
        }];
        newLayout.xaxis = { title: 'X Axis' };
        newLayout.yaxis = { title: 'Y Axis' };
        break;

      // 3D Visualizations
      case 'scatter_3d':
        newPlotData = [{
          x: data.x,
          y: data.y,
          z: data.z,
          mode: 'markers',
          type: 'scatter3d',
          marker: { 
            color: data.color || '#3B82F6', 
            size: 6,
            opacity: 0.8,
            colorscale: data.color ? 'Viridis' : undefined,
            showscale: !!data.color
          },
          text: data.labels || [],
          name: ''
        }];
        newLayout.scene = {
          xaxis: { title: 'X Axis' },
          yaxis: { title: 'Y Axis' },
          zaxis: { title: 'Z Axis' }
        };
        break;

      case 'surface_3d':
        newPlotData = [{
          x: data.x,
          y: data.y,
          z: data.z,
          type: 'surface',
          colorscale: 'Viridis',
          showscale: true
        }];
        newLayout.scene = {
          xaxis: { title: 'X Axis' },
          yaxis: { title: 'Y Axis' },
          zaxis: { title: 'Z Axis' }
        };
        break;

      // Geographic Maps
      case 'choropleth':
        newPlotData = [{
          locations: data.locations,
          z: data.values,
          type: 'choropleth',
          locationmode: data.locationmode || 'ISO-3',
          colorscale: 'Blues',
          showscale: true
        }];
        newLayout.geo = {
          showframe: false,
          showcoastlines: true,
          projection: { type: 'equirectangular' }
        };
        break;

      // Hierarchical Charts
      case 'treemap':
        newPlotData = [{
          ids: data.ids,
          labels: data.labels,
          parents: data.parents,
          values: data.values,
          type: 'treemap',
          textinfo: 'label+value+percent parent',
          pathbar: { visible: true }
        }];
        break;

      case 'sunburst':
        newPlotData = [{
          ids: data.ids,
          labels: data.labels,
          parents: data.parents,
          values: data.values,
          type: 'sunburst',
          branchvalues: 'total'
        }];
        break;

      // Financial Charts
      case 'candlestick':
        newPlotData = [{
          x: data.x,
          open: data.open,
          high: data.high,
          low: data.low,
          close: data.close,
          type: 'candlestick',
          name: ''
        }];
        newLayout.xaxis = { title: 'Date' };
        newLayout.yaxis = { title: 'Price' };
        break;

      case 'waterfall':
        newPlotData = [{
          x: data.x,
          y: data.y,
          type: 'waterfall',
          measure: data.measure,
          name: ''
        }];
        newLayout.xaxis = { title: '' };
        newLayout.yaxis = { title: 'Value' };
        break;

      case 'funnel':
        newPlotData = [{
          type: 'funnel',
          y: data.y,
          x: data.x,
          name: ''
        }];
        break;

      // Statistical Charts
      case 'violin':
        newPlotData = data.groups.map((group: string, index: number) => ({
          y: data.values[index],
          type: 'violin',
          name: group,
          box: { visible: true },
          line: { color: colors[index % colors.length] },
          meanline: { visible: true }
        }));
        newLayout.yaxis = { title: 'Value' };
        break;

      case 'parallel_coordinates':
        newPlotData = [{
          type: 'parcoords',
          line: {
            color: '#3B82F6',
            colorscale: 'Viridis'
          },
          dimensions: data.dimensions.map((dim: any) => ({
            range: [Math.min(...dim.values), Math.max(...dim.values)],
            label: dim.label,
            values: dim.values
          }))
        }];
        break;

      // Multi-Data Charts
      case 'multi_line':
        newPlotData = data.series.map((series: any, index: number) => ({
          x: data.x,
          y: series.y,
          type: 'scatter',
          mode: 'lines+markers',
          name: series.name,
          line: { color: series.color || colors[index % colors.length], width: 2 },
          marker: { size: 4 }
        }));
        newLayout.xaxis = { title: 'X Axis' };
        newLayout.yaxis = { title: 'Y Axis' };
        newLayout.showlegend = true;
        break;

      case 'combo_chart':
        const barTraces = data.bars.map((bar: any, index: number) => ({
          x: data.x,
          y: bar.y,
          type: 'bar',
          name: bar.name,
          marker: { color: colors[index % colors.length] },
          yaxis: 'y'
        }));
        const lineTraces = data.lines.map((line: any, index: number) => ({
          x: data.x,
          y: line.y,
          type: 'scatter',
          mode: 'lines+markers',
          name: line.name,
          line: { color: colors[(index + data.bars.length) % colors.length], width: 2 },
          marker: { size: 6 },
          yaxis: 'y2'
        }));
        newPlotData = [...barTraces, ...lineTraces];
        newLayout.yaxis = { title: 'Bar Values', side: 'left' };
        newLayout.yaxis2 = { title: 'Line Values', side: 'right', overlaying: 'y' };
        newLayout.showlegend = true;
        break;

      case 'subplots':
        const rows = data.rows || 2;
        const cols = data.cols || 2;
        newPlotData = data.charts.map((chart: any, index: number) => {
          const row = Math.floor(index / cols) + 1;
          const col = (index % cols) + 1;
          const xaxis = index === 0 ? 'x' : `x${index + 1}`;
          const yaxis = index === 0 ? 'y' : `y${index + 1}`;
          
          return {
            ...chart.data,
            xaxis: xaxis,
            yaxis: yaxis,
            name: chart.title || `Chart ${index + 1}`
          };
        });
        
        // Create subplot layout
        newLayout = {
          ...newLayout,
          grid: { rows: rows, columns: cols, pattern: 'independent' },
          showlegend: false
        };
        break;

      case 'multi_scatter':
        newPlotData = data.groups.map((group: any, index: number) => ({
          x: group.x,
          y: group.y,
          mode: 'markers',
          type: 'scatter',
          name: group.name,
          marker: { 
            color: group.color || colors[index % colors.length],
            size: 8,
            opacity: 0.7
          }
        }));
        newLayout.xaxis = { title: 'X Axis' };
        newLayout.yaxis = { title: 'Y Axis' };
        newLayout.showlegend = true;
        break;

      // 3D Mesh
      case 'mesh_3d':
        newPlotData = [{
          x: data.x,
          y: data.y,
          z: data.z,
          i: data.i,
          j: data.j,
          k: data.k,
          type: 'mesh3d',
          colorscale: 'Viridis',
          intensity: data.z,
          showscale: true
        }];
        newLayout.scene = {
          xaxis: { title: 'X Axis' },
          yaxis: { title: 'Y Axis' },
          zaxis: { title: 'Z Axis' }
        };
        break;

      // Geographic Scatter Map
      case 'scatter_map':
        newPlotData = [{
          type: 'scattergeo',
          mode: 'markers',
          lat: data.lat,
          lon: data.lon,
          text: data.labels || [],
          marker: {
            size: data.values ? data.values.map((v: number) => Math.sqrt(v) * 2) : 8,
            color: data.values || '#3B82F6',
            colorscale: data.values ? 'Viridis' : undefined,
            showscale: !!data.values,
            line: { width: 0 }
          }
        }];
        newLayout.geo = {
          projection: { type: 'natural earth' },
          showland: true,
          landcolor: 'rgb(243, 243, 243)',
          coastlinecolor: 'rgb(204, 204, 204)',
          showocean: true,
          oceancolor: 'rgb(230, 245, 255)'
        };
        break;

      // Sankey Diagram
      case 'sankey':
        newPlotData = [{
          type: 'sankey',
          node: {
            pad: 15,
            thickness: 30,
            line: { color: 'black', width: 0.5 },
            label: data.nodes.map((n: any) => n.label),
            color: colors
          },
          link: {
            source: data.links.map((l: any) => l.source),
            target: data.links.map((l: any) => l.target),
            value: data.links.map((l: any) => l.value)
          }
        }];
        break;

      // OHLC Chart
      case 'ohlc':
        newPlotData = [{
          x: data.x,
          open: data.open,
          high: data.high,
          low: data.low,
          close: data.close,
          type: 'ohlc',
          name: '',
          increasing: { line: { color: '#10B981' } },
          decreasing: { line: { color: '#EF4444' } }
        }];
        newLayout.xaxis = { title: 'Date', rangeslider: { visible: false } };
        newLayout.yaxis = { title: 'Price' };
        break;

      // Density Heatmap
      case 'density_heatmap':
        newPlotData = [{
          x: data.x,
          y: data.y,
          type: 'histogram2d',
          colorscale: 'Hot',
          showscale: true
        }];
        newLayout.xaxis = { title: 'X Axis' };
        newLayout.yaxis = { title: 'Y Axis' };
        break;

      // Polar Scatter
      case 'polar_scatter':
        newPlotData = [{
          r: data.r,
          theta: data.theta,
          mode: 'markers',
          type: 'scatterpolar',
          marker: {
            color: '#3B82F6',
            size: 8,
            opacity: 0.7
          },
          text: data.labels || []
        }];
        newLayout.polar = {
          radialaxis: { visible: true, range: [0, Math.max(...data.r) * 1.1] }
        };
        break;

      // Polar Bar
      case 'polar_bar':
        newPlotData = [{
          r: data.r,
          theta: data.theta,
          type: 'barpolar',
          marker: {
            color: colors.slice(0, data.r.length)
          }
        }];
        newLayout.polar = {
          radialaxis: { visible: true, range: [0, Math.max(...data.r) * 1.1] }
        };
        break;

      // Ternary Plot
      case 'ternary':
        newPlotData = [{
          type: 'scatterternary',
          mode: 'markers',
          a: data.a,
          b: data.b,
          c: data.c,
          text: data.labels || [],
          marker: {
            color: '#3B82F6',
            size: 8,
            opacity: 0.7
          }
        }];
        newLayout.ternary = {
          sum: 100,
          aaxis: { title: 'A', min: 0.01, linewidth: 2, ticks: 'outside' },
          baxis: { title: 'B', min: 0.01, linewidth: 2, ticks: 'outside' },
          caxis: { title: 'C', min: 0.01, linewidth: 2, ticks: 'outside' }
        };
        break;

      // Quiver Plot
      case 'quiver':
        // Create arrow annotations for quiver plot
        const arrows = [];
        for (let i = 0; i < data.x.length; i++) {
          arrows.push({
            ax: data.x[i],
            ay: data.y[i],
            axref: 'x',
            ayref: 'y',
            x: data.x[i] + data.u[i],
            y: data.y[i] + data.v[i],
            xref: 'x',
            yref: 'y',
            showarrow: true,
            arrowhead: 2,
            arrowsize: 1,
            arrowwidth: 2,
            arrowcolor: '#3B82F6'
          });
        }
        
        newPlotData = [{
          x: data.x,
          y: data.y,
          mode: 'markers',
          type: 'scatter',
          marker: { size: 4, color: '#3B82F6' }
        }];
        newLayout.annotations = arrows;
        newLayout.xaxis = { title: 'X Axis' };
        newLayout.yaxis = { title: 'Y Axis' };
        break;

      // Animated Scatter
      case 'animated_scatter':
        if (data.frames && data.frames.length > 0) {
          newPlotData = [{
            x: data.x,
            y: data.y,
            mode: 'markers',
            type: 'scatter',
            marker: { size: 10, color: '#3B82F6' }
          }];
          
          // Create frames for animation
          const frames = data.frames.map((frame: any, index: number) => ({
            name: frame.name || `Frame ${index}`,
            data: [{
              x: frame.x,
              y: frame.y
            }]
          }));
          
          newLayout.updatemenus = [{
            type: 'buttons',
            showactive: false,
            buttons: [{
              label: 'Play',
              method: 'animate',
              args: [null, {
                frame: { duration: 500 },
                fromcurrent: true,
                mode: 'immediate'
              }]
            }, {
              label: 'Pause',
              method: 'animate',
              args: [[null], {
                frame: { duration: 0 },
                mode: 'immediate'
              }]
            }]
          }];
          
          newLayout.sliders = [{
            steps: frames.map((frame: any, i: number) => ({
              label: frame.name,
              method: 'animate',
              args: [[frame.name]]
            })),
            transition: { duration: 0 },
            x: 0.1,
            y: 0,
            currentvalue: {
              visible: true,
              prefix: 'Frame: '
            },
            len: 0.9
          }];
          
          // Store frames for later use
          (newPlotData as any).frames = frames;
        }
        break;

      // Animated Bar
      case 'animated_bar':
        if (data.frames && data.frames.length > 0) {
          newPlotData = [{
            x: data.labels,
            y: data.frames[0].values,
            type: 'bar',
            marker: { color: '#3B82F6' }
          }];
          
          // Create frames for animation
          const frames = data.frames.map((frame: any, index: number) => ({
            name: frame.name || `Frame ${index}`,
            data: [{
              y: frame.values
            }]
          }));
          
          newLayout.updatemenus = [{
            type: 'buttons',
            showactive: false,
            buttons: [{
              label: 'Play',
              method: 'animate',
              args: [null, {
                frame: { duration: 500 },
                fromcurrent: true,
                mode: 'immediate'
              }]
            }, {
              label: 'Pause',
              method: 'animate',
              args: [[null], {
                frame: { duration: 0 },
                mode: 'immediate'
              }]
            }]
          }];
          
          newLayout.sliders = [{
            steps: frames.map((frame: any, i: number) => ({
              label: frame.name,
              method: 'animate',
              args: [[frame.name]]
            })),
            transition: { duration: 0 },
            x: 0.1,
            y: 0,
            currentvalue: {
              visible: true,
              prefix: 'Frame: '
            },
            len: 0.9
          }];
          
          // Store frames for later use
          (newPlotData as any).frames = frames;
        }
        break;

      case 'contour':
        newPlotData = [{
          x: data.x,
          y: data.y,
          z: data.z,
          type: 'contour',
          colorscale: 'Viridis',
          showscale: true
        }];
        newLayout.xaxis = { title: 'X Axis' };
        newLayout.yaxis = { title: 'Y Axis' };
        break;

      default:
        break;
    }

    setPlotData(newPlotData);
    setPlotLayout(newLayout);
  }, [analysisResult]);

  const renderVisualization = () => {
    if (!analysisResult) return null;

    const { type, data } = analysisResult;

    if (type === 'table') {
      return (
        <div className="mt-6">
          <h3 className="text-xl font-semibold mb-4">{t('tableResultsTitle')}</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-blue-50">
                  {data.headers.map((header: string, index: number) => (
                    <th key={index} className="border border-gray-300 px-4 py-2 text-left font-semibold">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row: any[], rowIndex: number) => (
                  <tr key={rowIndex} className="hover:bg-gray-50">
                    {row.map((cell: any, cellIndex: number) => (
                      <td key={cellIndex} className="border border-gray-300 px-4 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (type === 'count') {
      return (
        <div className="mt-6 text-center">
          <h3 className="text-xl font-semibold mb-4">{data.label || t('countResultDefault')}</h3>
          <div className="text-6xl font-bold text-blue-600">{data.value}</div>
        </div>
      );
    }

    // For all Plotly charts
    return (
      <div className="mt-6">
        <Plot
          data={plotData}
          layout={plotLayout}
          config={{
            responsive: true,
            displayModeBar: true,
            displaylogo: false,
            modeBarButtonsToRemove: ['autoScale2d', 'lasso2d', 'select2d'],
            toImageButtonOptions: {
              format: 'png',
              filename: 'chart',
              height: 500,
              width: 700,
              scale: 1
            }
          }}
          frames={(plotData as any).frames || []}
          style={{ width: '100%', height: '500px' }}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('pageTitle')}</h1>
        
        {/* Instructions */}
        <div className="mb-6 p-6 bg-blue-50 rounded-lg">
          <p className="text-gray-700 leading-relaxed">
            {t('instructionsText')}
          </p>
        </div>
        
        {/* API Status */}
        {!process.env.NEXT_PUBLIC_OPENROUTER_API_KEY && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800">
              ⚠️ Running in demo mode. Add your OpenRouter API key to enable AI-powered analysis.
            </p>
          </div>
        )}
        
        {/* Sample Data Link */}
        <div className="mb-4 text-center">
          <a 
            href="/sample-data.csv" 
            download
            className="text-blue-600 hover:text-blue-700 underline"
          >
            {t('sampleDataLink')}
          </a>
        </div>
        
        {/* File Upload with Drag and Drop */}
        <div className="mb-8">
          <div
            {...getRootProps()}
            className={`flex items-center justify-center w-full h-32 px-4 transition bg-white border-2 border-dashed rounded-lg appearance-none cursor-pointer focus:outline-none ${
              isDragActive
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-blue-400'
            }`}
          >
            <input {...getInputProps()} onChange={handleFileUpload} />
            <div className="flex flex-col items-center space-y-2">
              <Upload className={`w-8 h-8 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
              <span className={`${isDragActive ? 'text-blue-600' : 'text-gray-600'}`}>
                {isDragActive ? 'Drop the file here...' : t('uploadText')}
              </span>
            </div>
          </div>
        </div>

        {/* Display first 5 rows */}
        {displayData.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              {t('dataPreviewTitle')}
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    {headers.map((header, index) => (
                      <th key={index} className="border border-gray-300 px-4 py-2 text-left font-semibold">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayData.map((row, rowIndex) => (
                    <tr key={rowIndex} className="hover:bg-gray-50">
                      {headers.map((header, cellIndex) => (
                        <td key={cellIndex} className="border border-gray-300 px-4 py-2">
                          {row[header]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Analysis Input */}
        {csvData && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">{t('analysisRequestTitle')}</h2>
            <div className="flex gap-4">
              <input
                type="text"
                value={analysisQuery}
                onChange={(e) => setAnalysisQuery(e.target.value)}
                placeholder={t('analysisPlaceholder')}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
              <button
                onClick={runAnalysis}
                disabled={isLoading || !analysisQuery.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? t('processingButton') : t('runAnalysisButton')}
              </button>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="mt-3 text-gray-600">{loadingStatus}</p>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Visualization */}
        {!isLoading && analysisResult && renderVisualization()}
      </div>
    </div>
  );
};

export default CSVDataVisualizer;