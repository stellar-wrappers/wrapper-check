import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // AGENTS.md is the project's source of truth; stop `next dev` appending to it.
  agentRules: false,
  // The dev overlay sits on top of the neo-brutalist layout while reviewing it.
  devIndicators: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
