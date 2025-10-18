/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
       {
        protocol: 'https',
        hostname: 'maps.googleapis.com',
      }
    ],
  },
   devIndicators: {
    allowedDevOrigins: [
      "https://6000-firebase-studio-1753855957487.cluster-ys234awlzbhwoxmkkse6qo3fz6.cloudworkstations.dev"
    ],
  },
};

export default nextConfig;
