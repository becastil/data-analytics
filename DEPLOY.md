# CSV Data Visualizer - Deployment Guide

## Quick Start

### Local Development
```bash
npm install
npm run dev
```

### Docker Deployment
```bash
docker build -t csv-visualizer .
docker run -p 3000:3000 csv-visualizer
```

### Docker Compose
```bash
docker-compose up
```

## Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### Required Environment Variables

- `ANTHROPIC_API_KEY` - Your Anthropic API key for AI insights

### Optional Environment Variables

See `.env.example` for all available configuration options.

## Deployment Options

### 1. Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/csv-data-visualizer)

1. Click the deploy button above
2. Connect your GitHub repository
3. Configure environment variables
4. Deploy

### 2. Docker

Build and run with Docker:

```bash
# Build the image
docker build -t csv-visualizer .

# Run the container
docker run -p 3000:3000 \
  -e ANTHROPIC_API_KEY=your_key_here \
  csv-visualizer
```

### 3. Manual Deployment

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

## CI/CD Pipeline

The GitHub Actions workflow automatically:

1. Runs tests and linting on every push
2. Builds Docker images for main branch
3. Deploys to Vercel on main branch

### Required GitHub Secrets

- `DOCKER_USERNAME` - Docker Hub username
- `DOCKER_PASSWORD` - Docker Hub password
- `VERCEL_TOKEN` - Vercel deployment token
- `VERCEL_ORG_ID` - Vercel organization ID
- `VERCEL_PROJECT_ID` - Vercel project ID

## Health Monitoring

The application includes health check endpoints:

- `/api/health` - Comprehensive health check
- `/health` - Simple availability check (redirects to /api/health)

## Security Features

- CSP headers configured
- Rate limiting on API endpoints
- Security headers middleware
- Input validation and sanitization
- Error boundaries for graceful error handling

## Performance Monitoring

The application includes built-in performance monitoring:

- Web Vitals tracking
- Custom performance metrics
- Resource timing observation
- Error tracking and reporting

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Change the port
   PORT=3001 npm start
   ```

2. **Docker build fails**
   ```bash
   # Clear Docker cache
   docker builder prune
   docker build --no-cache -t csv-visualizer .
   ```

3. **API rate limiting**
   - Adjust `RATE_LIMIT_PER_MINUTE` in environment variables

## Production Checklist

- [ ] Configure all required environment variables
- [ ] Set up monitoring and alerting
- [ ] Configure backup strategy
- [ ] Review security headers
- [ ] Test health check endpoints
- [ ] Verify rate limiting configuration
- [ ] Set up SSL/TLS certificates
- [ ] Configure CDN if needed
- [ ] Test rollback procedure

## Support

For issues or questions, please open an issue on GitHub.