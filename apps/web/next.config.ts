import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@wwn/database", "@wwn/auth"],
  serverExternalPackages: ["postgres"],
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
