import type { NextConfig } from "next";

const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000");

const nextConfig: NextConfig = {
    images: {
        // The API runs on localhost during development; never allow this in production.
        dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
        remotePatterns: [
            // Shop photos uploaded through the Django admin.
            {
                protocol: apiUrl.protocol.replace(":", "") as "http" | "https",
                hostname: apiUrl.hostname,
                port: apiUrl.port,
                pathname: "/media/**",
            },
            // Mock images still used by the explore page.
            { protocol: "https", hostname: "flyriatravel.com", pathname: "/wp-content/**" },
        ],
    },
};

export default nextConfig;
