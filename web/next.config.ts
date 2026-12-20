import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The web app lives inside the backend folder, which has its own lockfile.
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
  },
  // Keep the project folder free of auto-generated agent instruction files.
  agentRules: false,
};

export default nextConfig;
