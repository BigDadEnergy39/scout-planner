import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // libsql uses native bindings — keep it out of the Next.js bundle
  serverExternalPackages: ['@libsql/client'],
}

export default nextConfig
