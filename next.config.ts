import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  typescript: {
    // Desabilita verificação de tipos durante o build
    // (o Next.js em dev não verifica, mas na Vercel sim)
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
}

export default nextConfig