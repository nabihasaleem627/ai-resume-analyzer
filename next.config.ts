import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow serving uploaded files from public directory
  async headers() {
    return [
      {
        source: "/uploads/resumes/:filename*",
        headers: [
          {
            key: "Content-Disposition",
            value: "inline",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
