import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 행사가 끝나 개소식 초청장·참석 회신과 심포지엄 사전등록을 내렸다(404).
  // 설문(/survey, /survey-results)은 계속 운영한다.
  // 코드는 재사용할 수 있게 남겨 두며, 다시 열려면 해당 rewrites 항목을 지우면 된다.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/invitation/:path*", destination: "/_closed" },
        { source: "/api/opening/:path*", destination: "/_closed" },
        { source: "/register", destination: "/_closed" },
        { source: "/api/register", destination: "/_closed" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
    ],
  },
};

export default nextConfig;
