import type { NextConfig } from "next";

import { PADDLE_CSP } from "./lib/billing/paddle-csp";

const isDev = process.env.NODE_ENV === "development";

/**
 * CSP allows self + Google Tag Manager / GA4 + Paddle checkout. `unsafe-inline` for
 * scripts is required by Next.js bootstrap inline scripts and GA4; `unsafe-eval` is
 * dev-only (React Refresh).
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com ${PADDLE_CSP.scriptSrc.join(" ")}`,
  `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com ${PADDLE_CSP.styleSrc.join(" ")}`,
  "img-src 'self' blob: data: https: http:",
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://accounts.google.com https://api.cloudinary.com ${PADDLE_CSP.connectSrc.join(" ")}`,
  `frame-src 'self' https: http: https://www.googletagmanager.com https://accounts.google.com ${PADDLE_CSP.frameSrc.join(" ")}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react", "motion"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "**",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
