import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These packages use native Node.js APIs and must NOT be bundled by webpack.
  // Next.js will require() them from node_modules at runtime instead.
  serverExternalPackages: ["pdf-parse", "mammoth", "groq-sdk"],
};

export default nextConfig;
