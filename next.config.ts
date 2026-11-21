import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server for the Docker image (see Dockerfile).
  output: "standalone",
  // src/lib/media.ts and proposal-html.ts read from public/ at run time, so the
  // tracer copied all of public/ into the standalone folder. The Dockerfile
  // already copies public/ itself; without this the image carried it twice.
  outputFileTracingExcludes: {
    "/*": ["public/**/*"],
  },
  images: {
    // Optimized images barely change — let browsers & Cloudflare hold them a month.
    minimumCacheTTL: 2_678_400,
  },
  async redirects() {
    return [
      // The project shipped as "Lakta" before the brand settled on Laqta —
      // keep the old case-study URL alive for anything already pointing at it.
      { source: "/work/lakta", destination: "/work/laqta", permanent: true },
      { source: "/proposals/ballroom-mvp.html", destination: "/proposals/ballroom-mvp", permanent: true },
      { source: "/proposals/ballroom-email-chatgpt.html", destination: "/proposals/ballroom-email-chatgpt", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Media assets (hero film, world art, portraits). Not "immutable":
        // some files (hero-ambient.mp4) are replaced in place on redeploys.
        source: "/media/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        // Self-hosted fonts: Google's file names change with every font version.
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Project screenshots are recaptured in place too.
        source: "/projects/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/(llms\\.txt|llms-full\\.txt|resume\\.pdf)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
