import type { NextConfig } from "next";
import { site } from "./src/content/site";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/resume", destination: site.resumeUrl, permanent: false }];
  },
};

export default nextConfig;
