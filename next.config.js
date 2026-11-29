/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Labit Diagnostics is now the homepage; keep the old URL working.
    return [{ source: "/diagnostics", destination: "/", permanent: true }];
  },
};

module.exports = nextConfig;
