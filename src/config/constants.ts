export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'CSV Data Visualizer',
  version: process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  api: {
    url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
    timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000'),
  },
  upload: {
    maxFileSize: parseInt(process.env.NEXT_PUBLIC_MAX_FILE_SIZE || '52428800'), // 50MB
    allowedFileTypes: (process.env.NEXT_PUBLIC_ALLOWED_FILE_TYPES || '.csv,.xlsx,.xls,.json').split(','),
  },
  features: {
    aiInsights: process.env.NEXT_PUBLIC_ENABLE_AI_INSIGHTS === 'true',
    export: process.env.NEXT_PUBLIC_ENABLE_EXPORT === 'true',
    darkMode: process.env.NEXT_PUBLIC_ENABLE_DARK_MODE === 'true',
  },
  performance: {
    chunkSize: parseInt(process.env.NEXT_PUBLIC_CHUNK_SIZE || '1000'),
    debounceMs: parseInt(process.env.NEXT_PUBLIC_DEBOUNCE_MS || '300'),
  },
} as const;

export const CHART_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#06b6d4', // cyan
  '#84cc16', // lime
] as const;

export const CHART_TYPES = [
  { value: 'bar', label: 'Bar Chart', description: 'Compare categories' },
  { value: 'line', label: 'Line Chart', description: 'Show trends over time' },
  { value: 'scatter', label: 'Scatter Plot', description: 'Show correlations' },
  { value: 'pie', label: 'Pie Chart', description: 'Show proportions' },
  { value: 'heatmap', label: 'Heatmap', description: 'Show density' },
  { value: 'box', label: 'Box Plot', description: 'Show distribution' },
  { value: 'histogram', label: 'Histogram', description: 'Show frequency' },
] as const;

export const FILE_MIME_TYPES = {
  csv: 'text/csv',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xls: 'application/vnd.ms-excel',
  json: 'application/json',
} as const;