/** @type {import('next').NextConfig} */
const isDesktopBuild = process.env.DESKTOP_BUILD === "1";

const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ["jsx", "tsx"],
  images: {
    unoptimized: true,
  },
  output: isDesktopBuild ? "export" : undefined,
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

module.exports = nextConfig;



