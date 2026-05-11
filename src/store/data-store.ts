import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export interface DataRow {
  [key: string]: any;
}

export interface ParsedData {
  headers: string[];
  rows: any[][];
  objects: DataRow[];
  fileName?: string;
  fileSize?: number;
  uploadedAt?: Date;
}

export interface ChartConfig {
  id: string;
  type: 'line' | 'bar' | 'scatter' | 'pie' | 'heatmap' | 'box' | 'histogram';
  xAxis?: string;
  yAxis?: string | string[];
  title?: string;
  colors?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
}

interface DataStore {
  // Data
  data: ParsedData | null;
  hasData: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Charts
  charts: ChartConfig[];
  activeChartId: string | null;
  
  // Actions
  setData: (data: ParsedData) => void;
  clearData: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Chart actions
  addChart: (chart: ChartConfig) => void;
  updateChart: (id: string, updates: Partial<ChartConfig>) => void;
  removeChart: (id: string) => void;
  setActiveChart: (id: string | null) => void;
  
  // Computed
  getColumnTypes: () => Map<string, 'number' | 'string' | 'date' | 'boolean'>;
  getNumericColumns: () => string[];
  getCategoricalColumns: () => string[];
}

export const useDataStore = create<DataStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        data: null,
        hasData: false,
        isLoading: false,
        error: null,
        charts: [],
        activeChartId: null,
        
        // Actions
        setData: (data) => set({ 
          data, 
          hasData: true, 
          error: null,
          charts: [] // Reset charts when new data is loaded
        }),
        
        clearData: () => set({ 
          data: null, 
          hasData: false, 
          error: null,
          charts: [],
          activeChartId: null
        }),
        
        setLoading: (isLoading) => set({ isLoading }),
        
        setError: (error) => set({ error, isLoading: false }),
        
        // Chart actions
        addChart: (chart) => set((state) => ({
          charts: [...state.charts, chart],
          activeChartId: chart.id
        })),
        
        updateChart: (id, updates) => set((state) => ({
          charts: state.charts.map((chart) =>
            chart.id === id ? { ...chart, ...updates } : chart
          )
        })),
        
        removeChart: (id) => set((state) => ({
          charts: state.charts.filter((chart) => chart.id !== id),
          activeChartId: state.activeChartId === id ? null : state.activeChartId
        })),
        
        setActiveChart: (id) => set({ activeChartId: id }),
        
        // Computed methods
        getColumnTypes: () => {
          const { data } = get();
          const types = new Map<string, 'number' | 'string' | 'date' | 'boolean'>();
          
          if (!data || !data.objects.length) return types;
          
          data.headers.forEach((header) => {
            const samples = data.objects
              .slice(0, 100)
              .map((row) => row[header])
              .filter((val) => val !== null && val !== undefined && val !== '');
            
            if (samples.length === 0) {
              types.set(header, 'string');
              return;
            }
            
            // Check if all samples are numbers
            if (samples.every((val) => !isNaN(Number(val)))) {
              types.set(header, 'number');
            }
            // Check if all samples are booleans
            else if (samples.every((val) => 
              typeof val === 'boolean' || 
              val === 'true' || 
              val === 'false' || 
              val === 'True' || 
              val === 'False'
            )) {
              types.set(header, 'boolean');
            }
            // Check if samples look like dates
            else if (samples.every((val) => {
              const date = new Date(val);
              return !isNaN(date.getTime());
            })) {
              types.set(header, 'date');
            }
            // Default to string
            else {
              types.set(header, 'string');
            }
          });
          
          return types;
        },
        
        getNumericColumns: () => {
          const types = get().getColumnTypes();
          return Array.from(types.entries())
            .filter(([_, type]) => type === 'number')
            .map(([column]) => column);
        },
        
        getCategoricalColumns: () => {
          const types = get().getColumnTypes();
          return Array.from(types.entries())
            .filter(([_, type]) => type === 'string' || type === 'boolean')
            .map(([column]) => column);
        },
      }),
      {
        name: 'csv-data-store',
        partialize: (state) => ({
          // Only persist data and charts, not loading states
          data: state.data,
          charts: state.charts,
        }),
      }
    )
  )
);