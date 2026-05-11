export type ChartCategory = 
  | 'basic'
  | 'statistical'
  | '3d'
  | 'geographic'
  | 'hierarchical'
  | 'financial'
  | 'timeseries';

export type ChartType = 
  // Basic Charts
  | 'line'
  | 'bar'
  | 'scatter'
  | 'pie'
  | 'area'
  | 'bubble'
  | 'radar'
  | 'polar'
  
  // Advanced Statistical Charts
  | 'histogram'
  | 'box'
  | 'violin'
  | 'parallel-coordinates'
  | 'contour'
  | 'density-heatmap'
  | 'distribution'
  | 'qq-plot'
  | 'ridge-plot'
  | 'hexbin'
  
  // 3D Visualizations
  | '3d-scatter'
  | '3d-surface'
  | '3d-mesh'
  | '3d-bar'
  | '3d-ribbon'
  | '3d-line'
  
  // Geographic & Spatial
  | 'choropleth'
  | 'scatter-map'
  | 'density-map'
  | 'bubble-map'
  | 'flow-map'
  | 'heat-map-geo'
  
  // Hierarchical & Network
  | 'treemap'
  | 'sunburst'
  | 'sankey'
  | 'network'
  | 'chord'
  | 'icicle'
  | 'dendrogram'
  | 'force-directed'
  
  // Financial & Business
  | 'candlestick'
  | 'ohlc'
  | 'waterfall'
  | 'funnel'
  | 'gauge'
  | 'bullet'
  | 'kpi-card'
  | 'indicator'
  
  // Time Series & Animation
  | 'animated-scatter'
  | 'animated-bar'
  | 'race-chart'
  | 'timeline'
  | 'gantt'
  | 'stream-graph'
  | 'calendar-heatmap';

export interface ChartDefinition {
  type: ChartType;
  category: ChartCategory;
  name: string;
  description: string;
  icon?: string;
  requiredDataTypes: {
    x?: DataType[];
    y?: DataType[];
    z?: DataType[];
    values?: DataType[];
    labels?: DataType[];
    size?: DataType[];
    color?: DataType[];
    lat?: DataType[];
    lon?: DataType[];
    source?: DataType[];
    target?: DataType[];
    parent?: DataType[];
    open?: DataType[];
    high?: DataType[];
    low?: DataType[];
    close?: DataType[];
    volume?: DataType[];
  };
  minDataPoints?: number;
  maxDimensions?: number;
  supportedExports: ExportFormat[];
  customOptions?: ChartCustomOptions;
}

export type DataType = 'number' | 'string' | 'date' | 'boolean' | 'category' | 'geo';

export type ExportFormat = 'png' | 'svg' | 'pdf' | 'csv' | 'json' | 'html';

export interface ChartCustomOptions {
  // Common options
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  animation?: boolean;
  responsive?: boolean;
  
  // Statistical options
  showOutliers?: boolean;
  showQuartiles?: boolean;
  showMean?: boolean;
  showMedian?: boolean;
  binSize?: number;
  kernelType?: 'gaussian' | 'epanechnikov' | 'uniform';
  bandwidth?: number;
  
  // 3D options
  cameraPosition?: { x: number; y: number; z: number };
  lighting?: boolean;
  rotation?: boolean;
  perspective?: boolean;
  
  // Geographic options
  mapProjection?: 'natural-earth' | 'mercator' | 'orthographic' | 'albers-usa';
  showBorders?: boolean;
  showCoastlines?: boolean;
  zoom?: number;
  center?: { lat: number; lon: number };
  
  // Hierarchical options
  drillDown?: boolean;
  maxDepth?: number;
  nodeSize?: 'value' | 'equal';
  linkType?: 'straight' | 'curved' | 'step';
  
  // Financial options
  showVolume?: boolean;
  indicators?: string[];
  movingAverages?: number[];
  bollingerBands?: boolean;
  
  // Animation options
  duration?: number;
  fps?: number;
  loop?: boolean;
  autoPlay?: boolean;
  controls?: boolean;
}

export interface ChartData {
  type: ChartType;
  data: any;
  layout?: any;
  config?: any;
  customOptions?: ChartCustomOptions;
}

export interface ChartProps {
  data: any[];
  columns: string[];
  options?: ChartCustomOptions;
  width?: number | string;
  height?: number | string;
  theme?: 'light' | 'dark';
  onExport?: (format: ExportFormat) => void;
  onError?: (error: Error) => void;
}

export interface ChartFactoryConfig {
  type: ChartType;
  data: any[];
  columns: {
    x?: string;
    y?: string | string[];
    z?: string;
    values?: string;
    labels?: string;
    size?: string;
    color?: string;
    lat?: string;
    lon?: string;
    source?: string;
    target?: string;
    parent?: string;
    open?: string;
    high?: string;
    low?: string;
    close?: string;
    volume?: string;
    time?: string;
  };
  options?: ChartCustomOptions;
}