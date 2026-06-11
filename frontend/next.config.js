/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "http",  hostname: "localhost",              port: "8000" },
      { protocol: "https", hostname: "*.onrender.com"                       },
      { protocol: "https", hostname: "res.cloudinary.com"                   },
      { protocol: "https", hostname: "lh3.googleusercontent.com"            },
    ],
    unoptimized: true,
  },
};

module.exports = nextConfig;
