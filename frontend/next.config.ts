import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import withPWA from "next-pwa";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,

  // Transpile Apollo Client for proper module resolution
  transpilePackages: ['@apollo/client'],

  experimental: {
    optimizeCss: true, // Optimize CSS loading
    optimizePackageImports: ['@mui/material', '@mui/icons-material'], // Tree-shake MUI
  },

  images: {
    remotePatterns: [],
    formats: ['image/avif', 'image/webp'], // Modern image formats
  },

  // Fix Sentry/OpenTelemetry package warnings
  serverExternalPackages: ["import-in-the-middle", "require-in-the-middle"],

  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },

  // Webpack optimizations for code splitting
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.optimization = config.optimization || {};
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          mui: {
            name: 'mui',
            test: /[\\/]node_modules[\\/]@mui[\\/]/,
            priority: 10,
          },
          react: {
            name: 'react',
            test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
            priority: 10,
          },
        },
      };
    }
    return config;
  },
};

// Runtime caching configuration for PWA
// Note: Using type assertion for workbox options that next-pwa types don't fully cover
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const runtimeCaching: any[] = [
  // Cache page navigations (HTML) with Network First strategy
  {
    urlPattern:
      /^https?:\/\/.*\/(?:dashboard|courses|flashcards|exams|analytics|settings|profile|notebook|qbank|series|progress|notifications|subscription).*/i,
    handler: "NetworkFirst",
    options: {
      cacheName: "pages-cache",
      expiration: {
        maxEntries: 50,
        maxAgeSeconds: 24 * 60 * 60, // 24 hours
      },
      networkTimeoutSeconds: 10,
    },
  },
  // Cache static assets (JS, CSS) with Stale-While-Revalidate
  {
    urlPattern: /\/_next\/static\/.*/i,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "static-assets-cache",
      expiration: {
        maxEntries: 200,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
      },
    },
  },
  // Cache Next.js data requests with Network First
  {
    urlPattern: /\/_next\/data\/.*/i,
    handler: "NetworkFirst",
    options: {
      cacheName: "next-data-cache",
      expiration: {
        maxEntries: 100,
        maxAgeSeconds: 24 * 60 * 60, // 24 hours
      },
      networkTimeoutSeconds: 10,
    },
  },
  // Cache images with Cache First (good for performance)
  {
    urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|avif|ico)$/i,
    handler: "CacheFirst",
    options: {
      cacheName: "images-cache",
      expiration: {
        maxEntries: 100,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
      },
    },
  },
  // Cache fonts with Cache First
  {
    urlPattern: /\.(?:woff|woff2|ttf|otf|eot)$/i,
    handler: "CacheFirst",
    options: {
      cacheName: "fonts-cache",
      expiration: {
        maxEntries: 20,
        maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
      },
    },
  },
  // Cache Google Fonts with Stale-While-Revalidate
  {
    urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "google-fonts-cache",
      expiration: {
        maxEntries: 30,
        maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
      },
    },
  },
  // Cache API calls with Network First and short cache
  {
    urlPattern: /^https?:\/\/.*\/api\/.*/i,
    handler: "NetworkFirst",
    options: {
      cacheName: "api-cache",
      expiration: {
        maxEntries: 100,
        maxAgeSeconds: 5 * 60, // 5 minutes
      },
      networkTimeoutSeconds: 10,
    },
  },
  // Fallback for all other requests
  {
    urlPattern: /^https?.*/,
    handler: "NetworkFirst",
    options: {
      cacheName: "default-cache",
      expiration: {
        maxEntries: 200,
        maxAgeSeconds: 24 * 60 * 60, // 24 hours
      },
      networkTimeoutSeconds: 10,
    },
  },
];

const pwaConfig = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  fallbacks: {
    document: "/offline",
  },
  cacheOnFrontEndNav: true,
  reloadOnOnline: true,
  runtimeCaching,
} as any); // eslint-disable-line @typescript-eslint/no-explicit-any

const sentryConfig = withSentryConfig(pwaConfig(nextConfig), {
  silent: true,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
});

export default sentryConfig;
