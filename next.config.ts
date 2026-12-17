import type { NextConfig } from 'next';
import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' });

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Smaller Docker image: .next/standalone carries only what the server needs.
  output: 'standalone',
  experimental: {
    // Import only the icons/components that are used, not the whole package.
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
};

export default withBundleAnalyzer(nextConfig);
