/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export — produces fully prerendered HTML for fastest serve
  // and zero runtime cost. Perfect for our use case: data is updated
  // once or twice a day by the scraper repo, the webapp redeploys when
  // it changes.
  output: "export",

  // Required for static export when using next/image (we don't use it
  // currently, but enables it for the future).
  images: { unoptimized: true },

  // Trailing slashes ensure paths work consistently when served by
  // static hosts (avoids /politician/foo vs /politician/foo/ issues).
  trailingSlash: true,
};

module.exports = nextConfig;
