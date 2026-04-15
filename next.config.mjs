/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/DigitalPMOv2',
  assetPrefix: '/DigitalPMOv2/',
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
