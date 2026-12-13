import type { NextConfig } from "next";
import { site } from "./src/content/site";

const nextConfig: NextConfig = {
  // Stop `next dev` from writing an AGENTS.md of generic AI-agent instructions into the repo.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // The stylesheet comes inside the HTML rather than as a request the page waits for. It's
    // about 11 KB compressed and the site is one page, so there's nothing to gain from caching
    // it separately.
    inlineCss: true,
  },
  async redirects() {
    return [{ source: "/resume", destination: site.resumeUrl, permanent: false }];
  },
};

export default nextConfig;
