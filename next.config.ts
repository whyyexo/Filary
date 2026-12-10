import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  outputFileTracingRoot: root,
  turbopack: {
    root,
  },
  // Helios server + mobile are separate trees — don't let webpack crawl them.
  webpack: (config, { dev }) => {
    // Nested firebase/*/node_modules break resolution of @firebase/* — pin to root.
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...(config.resolve.alias as Record<string, string>),
      "@firebase/util": path.join(root, "node_modules/@firebase/util"),
      "@firebase/logger": path.join(root, "node_modules/@firebase/logger"),
      "@firebase/component": path.join(root, "node_modules/@firebase/component"),
      "@firebase/app": path.join(root, "node_modules/@firebase/app"),
    };
    config.watchOptions = {
      ...config.watchOptions,
      ignored: [
        "**/.git/**",
        "**/node_modules/**",
        "**/mobile/**",
        "**/packages/helios-server/**",
        "**/node_modules 2/**",
        "**/.next/**",
      ],
    };
    if (dev) {
      config.snapshot = {
        ...config.snapshot,
        managedPaths: [
          ...(config.snapshot?.managedPaths ?? []),
          path.join(root, "packages/helios-server"),
          path.join(root, "mobile"),
        ],
      };
    }
    return config;
  },
  transpilePackages: [
    "@helios/sdk",
    "@bible-strong/avatar-react",
    "@bible-strong/avatar-core",
  ],
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "auth.localhost",
    "auth.getfilary.com",
    "ig.localhost",
    "x.localhost",
    "ds.localhost",
    "ig.getfilary.com",
    "x.getfilary.com",
    "ds.getfilary.com",
  ],
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
      ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
    ] }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "hoirqrkdgbmvpwutwuwj.supabase.co",
      },
    ],
  },
};

export default nextConfig;
