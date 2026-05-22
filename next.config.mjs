/** @type {import('next').NextConfig} */
const isCapacitor = process.env.BUILD_TARGET === "capacitor";

const nextConfig = {
  ...(isCapacitor && {
    output: "export",
    images: { unoptimized: true },
  }),
};

export default nextConfig;
