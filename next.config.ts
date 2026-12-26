import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Send visitors and crawlers on the old Vercel address to the real domain,
  // so Google and AI search only ever index www.huzair.si.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "huzairahmedkhan.vercel.app" }],
        destination: "https://www.huzair.si/:path*",
        permanent: true,
      },
      // Old text pages, replaced by the homepage and the guides
      { source: "/mcp-server-developer", destination: "/", permanent: true },
      { source: "/mcp-apps-developer", destination: "/", permanent: true },
      { source: "/do-i-need-an-mcp-server", destination: "/should-your-saas-have-an-mcp-server", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Homepage images, styles and scripts
        source: "/home/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
