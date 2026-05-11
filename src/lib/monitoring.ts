'use client';

// Performance monitoring utilities
import { useEffect, useRef } from 'react';

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetric[]> = new Map();
  private timers: Map<string, number> = new Map();

  // Start timing an operation
  startTimer(name: string): void {
    this.timers.set(name, performance.now());
  }

  // End timing and record the metric
  endTimer(name: string, unit = 'ms'): number | null {
    const startTime = this.timers.get(name);
    if (!startTime) {
      console.warn(`No timer found for: ${name}`);
      return null;
    }

    const duration = performance.now() - startTime;
    this.timers.delete(name);

    this.recordMetric(name, duration, unit);
    return duration;
  }

  // Record a custom metric
  recordMetric(name: string, value: number, unit = 'ms'): void {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: Date.now(),
    };

    const metrics = this.metrics.get(name) || [];
    metrics.push(metric);
    
    // Keep only last 100 metrics per name
    if (metrics.length > 100) {
      metrics.shift();
    }
    
    this.metrics.set(name, metrics);

    // Log in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${name}: ${value.toFixed(2)}${unit}`);
    }

    // Send to analytics in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToAnalytics(metric);
    }
  }

  // Get metrics for a specific operation
  getMetrics(name: string): PerformanceMetric[] {
    return this.metrics.get(name) || [];
  }

  // Get all metrics
  getAllMetrics(): Map<string, PerformanceMetric[]> {
    return this.metrics;
  }

  // Calculate statistics for a metric
  getStats(name: string): {
    count: number;
    average: number;
    min: number;
    max: number;
    p50: number;
    p95: number;
    p99: number;
  } | null {
    const metrics = this.metrics.get(name);
    if (!metrics || metrics.length === 0) {
      return null;
    }

    const values = metrics.map(m => m.value).sort((a, b) => a - b);
    const count = values.length;
    const sum = values.reduce((a, b) => a + b, 0);

    return {
      count,
      average: sum / count,
      min: values[0],
      max: values[count - 1],
      p50: this.percentile(values, 50),
      p95: this.percentile(values, 95),
      p99: this.percentile(values, 99),
    };
  }

  private percentile(values: number[], percentile: number): number {
    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[Math.max(0, index)];
  }

  // Send metrics to analytics service
  private sendToAnalytics(metric: PerformanceMetric): void {
    // Google Analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'timing_complete', {
        name: metric.name,
        value: Math.round(metric.value),
        event_category: 'Performance',
      });
    }

    // Custom analytics endpoint
    if (process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT) {
      fetch(process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metric),
      }).catch(() => {
        // Silently fail - don't impact user experience
      });
    }
  }

  // Clear all metrics
  clear(): void {
    this.metrics.clear();
    this.timers.clear();
  }
}

// Web Vitals monitoring
export function reportWebVitals(metric: any): void {
  const { id, name, value, label } = metric;

  // Log in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Web Vital] ${label || name}: ${value}`);
  }

  // Send to analytics
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', name, {
      value: Math.round(name === 'CLS' ? value * 1000 : value),
      event_label: id,
      non_interaction: true,
    });
  }

  // Send critical metrics to monitoring service
  const criticalMetrics = ['FCP', 'LCP', 'CLS', 'FID', 'TTFB'];
  if (criticalMetrics.includes(name)) {
    monitor.recordMetric(`web-vital-${name}`, value, 'ms');
  }
}

// Resource timing observer
export function observeResourceTiming(): void {
  if (typeof window === 'undefined' || !window.PerformanceObserver) {
    return;
  }

  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'resource') {
          const resourceEntry = entry as PerformanceResourceTiming;
          const duration = resourceEntry.duration;
          
          // Track slow resources
          if (duration > 1000) {
            monitor.recordMetric('slow-resource', duration, 'ms');
            console.warn(`Slow resource detected: ${resourceEntry.name} (${duration.toFixed(2)}ms)`);
          }
        }
      }
    });

    observer.observe({ entryTypes: ['resource'] });
  } catch (error) {
    console.error('Failed to setup resource timing observer:', error);
  }
}

// Error tracking
export function trackError(error: Error, context?: Record<string, any>): void {
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' ? window.location.href : 'server',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'server',
    context,
  };

  // Log in development
  if (process.env.NODE_ENV === 'development') {
    console.error('[Error Tracking]', errorInfo);
  }

  // Send to error tracking service in production
  if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SENTRY_DSN) {
    // Sentry integration would go here
    console.error('Production error:', errorInfo);
  }
}

// Create singleton instance
export const monitor = new PerformanceMonitor();

// Performance monitoring React hook
export function usePerformanceMonitor(componentName: string) {
  const renderCount = useRef(0);
  const mountTime = useRef<number>(0);

  useEffect(() => {
    // Track mount time
    mountTime.current = performance.now();
    renderCount.current++;

    // Track render count
    monitor.recordMetric(`${componentName}-render`, renderCount.current, 'count');

    return () => {
      // Track component lifetime
      const lifetime = performance.now() - mountTime.current;
      monitor.recordMetric(`${componentName}-lifetime`, lifetime, 'ms');
    };
  }, [componentName]);

  return {
    startTimer: (operation: string) => monitor.startTimer(`${componentName}-${operation}`),
    endTimer: (operation: string) => monitor.endTimer(`${componentName}-${operation}`),
    recordMetric: (name: string, value: number, unit?: string) => 
      monitor.recordMetric(`${componentName}-${name}`, value, unit),
  };
}