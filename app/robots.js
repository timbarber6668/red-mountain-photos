export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Client proposals are private links, not site content.
      disallow: '/proposals/',
    },
    sitemap: 'https://redmountainphotos.com/sitemap.xml',
  };
}
