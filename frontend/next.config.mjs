/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Enable standalone output for Docker
  output: 'standalone',
  // Force fresh build - v3
  generateBuildId: async () => {
    return `build-${Date.now()}`;
  },
};

export default nextConfig;
