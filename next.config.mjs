/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "cdwygedqlqnqrekjtivw.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  output: "standalone",
}

export default nextConfig
