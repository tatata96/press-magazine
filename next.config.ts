import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Next's dev server blocks dev-only requests from hosts it doesn't know, which leaves the page
// without JavaScript. In development the site is also opened through the HTTPS tunnel registered
// in Shopify, whose host is APP_ORIGIN's, and from phones at this computer's network address.
function getDevOrigins(): string[] {
  const networkAddresses = Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .filter(({ family, internal }) => family === "IPv4" && !internal)
    .map(({ address }) => address);

  try {
    return process.env.APP_ORIGIN
      ? [...networkAddresses, new URL(process.env.APP_ORIGIN).host]
      : networkAddresses;
  } catch {
    return networkAddresses;
  }
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getDevOrigins(),
  experimental: {
    agentFeedback: true,
  },
  images: {
    // Product images are served from Shopify's CDN.
    remotePatterns: [{protocol: "https", hostname: "cdn.shopify.com"}],
  },
  // The location data is read from disk at request time, so it stays external and its files
  // are included in the server bundle's file trace.
  serverExternalPackages: ["@countrystatecity/countries"],
  outputFileTracingIncludes: {
    "/**": ["./node_modules/@countrystatecity/countries/dist/data/**"],
  },
  cacheComponents: true,
  partialPrefetching: true,
};

export default withNextIntl(nextConfig);
