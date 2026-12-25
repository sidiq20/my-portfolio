import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "sidiqcodes.online" }],
        destination: "https://www.sidiqcodes.online/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
