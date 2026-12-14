import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // Plain static files (out/), deployed to Cloudflare Workers static assets (wrangler.jsonc).
  output: "export",
  // SC Studio on da.live only previews https apps, so local dev is shared through a tunnel (README).
  allowedDevOrigins: ["*.trycloudflare.com"],
};

export default nextConfig;
