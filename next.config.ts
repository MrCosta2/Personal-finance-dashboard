import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root so Turbopack resolves node_modules from this project
  // and never drifts to a stray lockfile elsewhere on the machine.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
