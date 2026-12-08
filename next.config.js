/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Patient pages forward to the Labit store, so there is one shop. Temporary (307) on purpose, so it can be
    // undone by deleting these lines. The software, partner and phlebotomist pages stay here.
    const store = "https://app.labit.online";
    const to = (source, path) => ({ source, destination: `${store}${path}`, permanent: false });
    return [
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
