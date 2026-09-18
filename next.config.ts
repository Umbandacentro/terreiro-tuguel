import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  typescript: {
    // Ignora erros de tipo no build (Next.js 16 não permite mais 'eslint' aqui)
    ignoreBuildErrors: true,
  },
}

export default nextConfig