import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // 카카오 책 표지 이미지
      { protocol: "https", hostname: "search1.kakaocdn.net" },
      { protocol: "https", hostname: "thumbnail.image.kakao.com" },
      // 구글 프로필 이미지
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
