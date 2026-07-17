import type { NextConfig } from "next";

const localDevIp = process.env.LOCAL_DEV_IP;

const nextConfig: NextConfig = {
  // Autorise l'iPhone / autre appareil sur le même Wi‑Fi en dev (Next.js 16+)
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "192.168.1.16",
    "192.168.1.16:3000",
    ...(localDevIp ? [localDevIp, `${localDevIp}:3000`] : []),
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
