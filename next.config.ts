import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "*.ufs.sh" },
      // ACCEPTED RISK: admins can paste an arbitrary image URL in the product
      // image field (see ImageUploader), so any https host must be allowed
      // here too. This means next/image's optimizer will fetch from whatever
      // host a logged-in admin points it at — acceptable because the admin
      // panel is single-operator and session-gated (src/proxy.ts), but this
      // pattern must not be copied onto any endpoint that takes URLs from
      // untrusted/public input.
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
