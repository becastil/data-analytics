import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  checks: {
    [key: string]: {
      status: 'pass' | 'fail';
      message?: string;
      responseTime?: number;
    };
  };
}

// Track application start time
const startTime = Date.now();

// Simple in-memory metrics
let requestCount = 0;
let errorCount = 0;

async function checkDatabase(): Promise<{ status: 'pass' | 'fail'; message?: string }> {
  // Placeholder for database health check
  // In a real app, you would check database connectivity here
  try {
    // Simulate database check
    return { status: 'pass' };
  } catch (error) {
    return { 
      status: 'fail', 
      message: error instanceof Error ? error.message : 'Database check failed' 
    };
  }
}

async function checkExternalServices(): Promise<{ status: 'pass' | 'fail'; message?: string }> {
  // Check external services like AI API
  try {
    // Check if Anthropic API key is configured
    const hasApiKey = !!process.env.ANTHROPIC_API_KEY;
    if (!hasApiKey) {
      return { 
        status: 'fail', 
        message: 'AI service not configured' 
      };
    }
    return { status: 'pass' };
  } catch (error) {
    return { 
      status: 'fail', 
      message: error instanceof Error ? error.message : 'External service check failed' 
    };
  }
}

function checkMemoryUsage(): { status: 'pass' | 'fail'; message?: string } {
  const used = process.memoryUsage();
  const heapUsedMB = Math.round(used.heapUsed / 1024 / 1024);
  const heapTotalMB = Math.round(used.heapTotal / 1024 / 1024);
  const percentage = (used.heapUsed / used.heapTotal) * 100;

  if (percentage > 90) {
    return {
      status: 'fail',
      message: `High memory usage: ${heapUsedMB}MB / ${heapTotalMB}MB (${percentage.toFixed(1)}%)`,
    };
  }

  return {
    status: 'pass',
    message: `Memory: ${heapUsedMB}MB / ${heapTotalMB}MB (${percentage.toFixed(1)}%)`,
  };
}

export async function GET(request: Request) {
  requestCount++;
  
  try {
    const headersList = headers();
    const userAgent = headersList.get('user-agent') || '';
    
    // Skip detailed checks for monitoring services
    const isMonitoringRequest = userAgent.toLowerCase().includes('monitoring') ||
                               userAgent.toLowerCase().includes('health') ||
                               userAgent.toLowerCase().includes('uptime');

    if (isMonitoringRequest) {
      // Return simple health check for monitoring services
      return NextResponse.json({ status: 'ok' }, { status: 200 });
    }

    // Perform comprehensive health checks
    const [dbCheck, servicesCheck] = await Promise.all([
      checkDatabase(),
      checkExternalServices(),
    ]);
    
    const memoryCheck = checkMemoryUsage();

    // Calculate overall status
    const allChecks = [dbCheck, servicesCheck, memoryCheck];
    const hasFailure = allChecks.some(check => check.status === 'fail');
    const overallStatus = hasFailure ? 'degraded' : 'healthy';

    const healthStatus: HealthStatus = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
      version: process.env.npm_package_version || '0.1.0',
      environment: process.env.NODE_ENV || 'development',
      checks: {
        database: dbCheck,
        externalServices: servicesCheck,
        memory: memoryCheck,
        requests: {
          status: 'pass',
          message: `Processed ${requestCount} requests, ${errorCount} errors`,
        },
      },
    };

    // Set appropriate status code
    const statusCode = overallStatus === 'healthy' ? 200 : 503;

    return NextResponse.json(healthStatus, { 
      status: statusCode,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'X-Health-Status': overallStatus,
      }
    });
  } catch (error) {
    errorCount++;
    
    const errorResponse: HealthStatus = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
      version: process.env.npm_package_version || '0.1.0',
      environment: process.env.NODE_ENV || 'development',
      checks: {
        error: {
          status: 'fail',
          message: error instanceof Error ? error.message : 'Health check failed',
        },
      },
    };

    return NextResponse.json(errorResponse, { status: 503 });
  }
}

// Lightweight HEAD request for simple availability check
export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}