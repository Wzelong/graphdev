import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:8000"

const nextConfig: NextConfig = {
  serverExternalPackages: [],
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_URL}/api/:path*`,
      },
    ];
  },
  httpAgentOptions: {
    keepAlive: true,
  },
  experimental: {
    proxyTimeout: 180000,
  },
};

export default nextConfig;
