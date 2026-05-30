import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Allow images from the local uploads directory
    remotePatterns: [],
  },
  // Exclude native Node.js modules from client bundle
  serverExternalPackages: ['@prisma/adapter-better-sqlite3', 'better-sqlite3', '@react-pdf/renderer'],
}

export default nextConfig
