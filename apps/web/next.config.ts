import type { NextConfig } from "next";

const apiOrigin = process.env.GAVIX_API_INTERNAL_URL ?? "http://127.0.0.1:8080";

const config: NextConfig = {
  images: {
    // Leave headroom in the production web service's 32 MiB /tmp tmpfs.
    maximumDiskCacheSize: 16 * 1024 * 1024,
    remotePatterns: [
      { protocol: "https", hostname: "tryaigame.com", port: "", pathname: "/assets/covers/**", search: "" },
      { protocol: "https", hostname: "ai8games.com", port: "", pathname: "/shots/**", search: "" },
      { protocol: "https", hostname: "www.freetogame.com", port: "", pathname: "/g/**", search: "" },
      { protocol: "https", hostname: "cdn2.y8.com", port: "", pathname: "/cloudimage/*/file/*.webp", search: "" },
    ],
  },
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiOrigin}/api/:path*` },
      { source: "/oauth2/:path*", destination: `${apiOrigin}/oauth2/:path*` },
      { source: "/swagger-ui", destination: `${apiOrigin}/swagger-ui` },
      { source: "/swagger-ui.html", destination: `${apiOrigin}/swagger-ui.html` },
      { source: "/swagger-ui/:path*", destination: `${apiOrigin}/swagger-ui/:path*` },
      { source: "/v3/api-docs.yaml", destination: `${apiOrigin}/v3/api-docs.yaml` },
      {
        source: "/login/oauth2/:path*",
        destination: `${apiOrigin}/login/oauth2/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
    ];
  },
};

export default config;
