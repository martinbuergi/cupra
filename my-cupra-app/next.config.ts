import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // SC Studio on da.live only previews https apps, so local dev is shared through a tunnel (README).
  allowedDevOrigins: ["*.trycloudflare.com"],
};

export default nextConfig;
