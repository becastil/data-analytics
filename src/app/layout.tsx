import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { Toaster } from '@/components/ui/toaster';
import { ErrorBoundary } from '@/components/error-boundary';
import { reportWebVitals } from '@/lib/monitoring';
import '@/styles/globals.css';

// Report web vitals
export { reportWebVitals };

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'CSV Data Visualizer',
  description: 'Upload, analyze, and visualize your CSV data with AI-powered insights',
  keywords: ['CSV', 'data visualization', 'analytics', 'AI insights', 'charts'],
  authors: [{ name: 'CSV Data Visualizer Team' }],
  openGraph: {
    title: 'CSV Data Visualizer',
    description: 'Upload, analyze, and visualize your CSV data with AI-powered insights',
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    siteName: 'CSV Data Visualizer',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CSV Data Visualizer',
    description: 'Upload, analyze, and visualize your CSV data with AI-powered insights',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ErrorBoundary>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <QueryProvider>
              {children}
              <Toaster />
            </QueryProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}