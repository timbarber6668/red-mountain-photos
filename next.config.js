/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // Client proposals are static pages in public/proposals/<slug>/. Next serves
  // public files only by exact name, so map the clean URLs to their index.html.
  // Proposals are shared by link only: tell every crawler not to index them.
  async headers() {
    return [
      {
        source: '/proposals/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
    ];
  },
  async rewrites() {
    return [
      { source: '/proposals/:slug', destination: '/proposals/:slug/index.html' },
      { source: '/proposals/:slug/:page', destination: '/proposals/:slug/:page/index.html' },
    ];
  },
}

module.exports = nextConfig
