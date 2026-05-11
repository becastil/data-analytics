import { z } from 'zod';

// Server-side environment variables schema
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  ANTHROPIC_API_KEY: z.string().optional(),
  RATE_LIMIT_PER_MINUTE: z.string().transform(Number).default('60'),
});

// Client-side environment variables schema
const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_APP_NAME: z.string().default('CSV Data Visualizer'),
  NEXT_PUBLIC_API_TIMEOUT: z.string().transform(Number).default('30000'),
  NEXT_PUBLIC_MAX_FILE_SIZE: z.string().transform(Number).default('10485760'),
  NEXT_PUBLIC_ENABLE_AI_INSIGHTS: z
    .string()
    .transform((val) => val === 'true')
    .default('true'),
  NEXT_PUBLIC_ENABLE_EXPORT: z
    .string()
    .transform((val) => val === 'true')
    .default('true'),
  NEXT_PUBLIC_ENABLE_DARK_MODE: z
    .string()
    .transform((val) => val === 'true')
    .default('true'),
  NEXT_PUBLIC_GA_MEASUREMENT_ID: z.string().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  NEXT_PUBLIC_CSP_REPORT_URI: z.string().optional(),
});

// Parse and validate environment variables
const parseEnv = () => {
  const serverEnv = serverEnvSchema.safeParse(process.env);
  const clientEnv = clientEnvSchema.safeParse(process.env);

  if (!serverEnv.success) {
    console.error('Server environment validation failed:', serverEnv.error.format());
    throw new Error('Invalid server environment variables');
  }

  if (!clientEnv.success) {
    console.error('Client environment validation failed:', clientEnv.error.format());
    throw new Error('Invalid client environment variables');
  }

  return {
    server: serverEnv.data,
    client: clientEnv.data,
  };
};

// Export validated environment variables
export const env = parseEnv();

// Type-safe environment variable access
export const getServerEnv = () => env.server;
export const getClientEnv = () => env.client;

// Helper to check if we're in production
export const isProduction = () => env.server.NODE_ENV === 'production';

// Helper to check if we're in development
export const isDevelopment = () => env.server.NODE_ENV === 'development';

// Helper to check if we're in test
export const isTest = () => env.server.NODE_ENV === 'test';