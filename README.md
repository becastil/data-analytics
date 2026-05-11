# CSV Data Visualizer

A production-ready Next.js 14 TypeScript application for advanced CSV data visualization with AI-powered analysis. Transform your data into insights with 30+ chart types including 3D visualizations, geographic maps, hierarchical charts, financial plots, and animated visualizations.

## Features

### Core Capabilities
- **30+ Chart Types**: Bar, line, scatter, pie, histogram, box plots, heatmaps, 3D visualizations, geographic maps, hierarchical charts, financial plots, and more
- **AI-Powered Analysis**: Natural language queries to analyze and visualize your data using OpenRouter API (supports Claude, GPT-4, and other models)
- **Smart CSV Parsing**: Automatic delimiter detection and data type inference
- **Interactive Visualizations**: Built with Plotly.js for interactive, responsive charts
- **Production-Ready**: Docker support, CI/CD pipeline, error boundaries, security headers, and performance monitoring

### Visualization Types

#### Basic Charts
- Bar Chart, Line Chart, Scatter Plot
- Pie Chart, Histogram, Box Plot
- Heatmap, Multi-Line Chart, Combo Chart

#### 3D Visualizations
- 3D Scatter Plot, 3D Surface Plot, 3D Mesh Plot

#### Geographic Maps
- Choropleth Map, Scatter Map

#### Hierarchical Charts
- Treemap, Sunburst Chart, Sankey Diagram

#### Financial Charts
- Candlestick Chart, OHLC Chart, Waterfall Chart

#### Statistical & Advanced
- Violin Plot, Parallel Coordinates, Contour Plot
- Density Heatmap, Polar Charts, Ternary Plot
- Animated Scatter and Bar Charts

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Charts**: Plotly.js (plotly.js-dist-min for optimized bundle)
- **State Management**: Zustand with persistence
- **Data Fetching**: TanStack Query
- **Forms**: React Hook Form + Zod validation
- **CSV Parsing**: PapaParse with automatic delimiter detection
- **AI Integration**: OpenRouter API (supports Claude, GPT-4, and other models)
- **Testing**: Vitest + Testing Library
- **Deployment**: Docker, Vercel, GitHub Actions CI/CD
- **Security**: Rate limiting, CSP headers, input validation

## Quick Start

### Prerequisites
- Node.js 18.17.0 or later
- npm 9.0.0 or later

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/csv-data-visualizer.git
cd csv-data-visualizer
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Configure your OpenRouter API key in `.env.local`:
```env
OPENROUTER_API_KEY=your-openrouter-api-key-here
OPENROUTER_API_URL=https://openrouter.ai/api/v1/chat/completions
AI_MODEL=anthropic/claude-3.5-sonnet
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Usage

### Basic Usage

1. **Upload CSV**: Click the upload area or drag and drop your CSV file
2. **Preview Data**: Review the first 5 rows of your data
3. **Ask Questions**: Type natural language queries like:
   - "Show me sales trends over time"
   - "Create a 3D scatter plot of price, size, and rating"
   - "Display revenue by region on a world map"
   - "Make a treemap of budget allocation"
   - "Animate sales growth over months"

### Example Queries

- **Basic Analysis**: "What's the total revenue?"
- **Trends**: "Show me monthly sales trends"
- **Comparisons**: "Compare performance across categories"
- **Geographic**: "Show sales data on a world map"
- **3D Visualization**: "Create a 3D surface plot of temperature variations"
- **Financial**: "Display stock prices as candlestick chart"
- **Hierarchical**: "Show budget breakdown as a sunburst chart"
- **Animation**: "Animate population growth over years"

## Project Structure

```
csv-data-visualizer/
├── src/
│   ├── app/                  # Next.js App Router pages
│   │   ├── api/              # API routes
│   │   │   ├── insights/     # AI analysis endpoint
│   │   │   └── health/       # Health check endpoint
│   │   ├── visualizer/       # Main visualizer page
│   │   └── layout.tsx        # Root layout with error boundary
│   ├── components/           # React components
│   │   └── error-boundary.tsx
│   ├── config/              # Configuration files
│   │   └── env.ts           # Environment validation
│   └── lib/                 # Utility libraries
│       └── monitoring.ts    # Performance monitoring
├── public/                  # Static assets
│   └── sample-data.csv     # Sample CSV for testing
├── .github/workflows/       # CI/CD pipelines
├── Dockerfile              # Docker containerization
├── docker-compose.yml      # Docker Compose config
├── vercel.json            # Vercel deployment config
└── package.json           # Dependencies and scripts
```

## Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint

# Docker
docker-compose up              # Run with Docker
docker build -t csv-visualizer . # Build Docker image
```

### Environment Variables

Key environment variables (see `.env.example` for full list):

- `OPENROUTER_API_KEY`: Your OpenRouter API key
- `OPENROUTER_API_URL`: OpenRouter API endpoint
- `AI_MODEL`: Model to use (e.g., anthropic/claude-3.5-sonnet)
- `NEXT_PUBLIC_MAX_FILE_SIZE`: Maximum CSV file size (default: 50MB)

## API Documentation

### POST /api/insights

Analyze CSV data and generate insights.

**Request Body:**
```json
{
  "dataSummary": {
    "columns": ["col1", "col2"],
    "rowCount": 100,
    "columnTypes": {"col1": "string", "col2": "number"},
    "sampleData": [...]
  }
}
```

**Response:**
```json
{
  "insights": [
    {
      "type": "pattern",
      "title": "Trend Detected",
      "description": "Increasing trend in sales",
      "confidence": 0.92
    }
  ]
}
```

### GET /api/health

Health check endpoint for monitoring.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00Z",
  "version": "0.1.0",
  "checks": {
    "api": "healthy",
    "memory": "healthy"
  }
}
```

## Deployment

### Vercel (Recommended)

1. Import your repository in Vercel
2. Configure environment variables
3. Deploy

### Docker

```bash
# Build and run with Docker Compose
docker-compose up

# Or build manually
docker build -t csv-visualizer .
docker run -p 3000:3000 --env-file .env csv-visualizer
```

### Manual Deployment

```bash
npm run build
npm run start
```

## Security

- **API Keys**: Stored server-side only (no NEXT_PUBLIC_ prefix)
- **Rate Limiting**: 60 requests per minute per IP
- **Security Headers**: CSP, HSTS, X-Frame-Options configured
- **Input Validation**: Zod schema validation
- **Error Boundaries**: Graceful error handling

## Performance

- **Optimized Bundle**: Using plotly.js-dist-min for smaller size
- **Dynamic Imports**: Chart library loaded only when needed
- **Web Vitals Tracking**: Monitoring FCP, LCP, CLS, FID, TTFB
- **Docker Multi-Stage Build**: Optimized production images

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please use the GitHub issues page.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Visualizations powered by [Plotly.js](https://plotly.com/javascript/)
- AI analysis via [OpenRouter](https://openrouter.ai/)
- UI components from [Lucide React](https://lucide.dev/)