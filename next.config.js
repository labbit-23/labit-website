/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: false,
  async headers() {
    return ["/demo/:path*", "/api/demo/:path*", "/connections", "/connection-samples/:path*"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
  async redirects() {
    // Patient pages forward to the Labit store, so there is one shop. Temporary (307) on purpose, so it can be
    // undone by deleting these lines. The software, partner and phlebotomist pages stay here.
    const store = "https://app.labit.online";
    const to = (source, path) => ({ source, destination: `${store}${path}`, permanent: false });
    return [
      ...["lab-admin", "collection-centre", "logistics", "dexa"].map((demo) => ({
        source: `/demo/${demo}`,
        destination: "/connections",
        permanent: false,
      })),
      to("/", "/"),
      to("/diagnostics", "/"),
      to("/tests", "/tests/"),
      to("/tests/:code", "/tests/"),
      to("/packages", "/packages/"),
      to("/packages/:slug", "/packages/"),
      to("/cart", "/cart/"),
    ];
  },
};

module.exports = nextConfig;
