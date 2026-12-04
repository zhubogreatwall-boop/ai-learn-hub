import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 允许本地/花生壳访问 dev 资源（否则 JS 被拦，页面按钮点不动）
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "1321864bnkh57.vicp.fun",
  ],
};

export default nextConfig;
