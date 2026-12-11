import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    "4192316c579481919a10ce95edec513a--3000--preview.chatgpt.site",
  ],
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
