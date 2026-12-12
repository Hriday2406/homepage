import type { NextConfig } from "next";
import { site } from "./src/content/site";

const nextConfig: NextConfig = {
  // Stop `next dev` from writing an AGENTS.md of generic AI-agent instructions into the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    return [{ source: "/resume", destination: site.resumeUrl, permanent: false }];
  },
};

export default nextConfig;
