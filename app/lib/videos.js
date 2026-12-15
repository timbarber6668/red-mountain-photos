// Video work shown on /video. Files are web encodes (1080p H.264) of Tim's clean masters.
// Full videos live on Bunny (media.redmountainphotos.com/site/video/); posters are in
// public/images/video/. In dev, videos are served from public/video-local (gitignored).
export const VIDEO_BASE =
  process.env.NODE_ENV === 'development' ? '/video-local/hq' : 'https://media.redmountainphotos.com/site/video';

// Each film has a 4K and a 1080p encode (x264 CRF 18 from the 4K masters).
// size: '4k' | '1080'. The hero loop is a single file (pass no size).
export const videoSrc = (slug, size) => `${VIDEO_BASE}/${slug}${size ? `-${size}` : ''}.mp4`;
export const posterSrc = (slug) => `/images/video/${slug}.jpg`; // 2560px
export const thumbSrc = (slug) => `/images/video/thumb/${slug}.jpg`; // 1280px, for the grid

// 4K when the player will cover enough real pixels to use it (retina laptops, big
// monitors, iPads), 1080p on phones, 1080p screens, Data Saver and 2G. Chrome's 3G
// estimate is too often wrong to trust, and Tim wants top quality.
export function pickSize() {
  if (typeof window === 'undefined') return '1080';
  const c = navigator.connection;
  if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return '1080';
  const px = Math.min(window.innerWidth, 1200) * (window.devicePixelRatio || 1);
  return px >= 1800 ? '4k' : '1080';
}

// Newest first. The first entry is the featured film at the top of the page.
// length is m:ss; date is when the film was finished (used for VideoObject uploadDate).
const videos = [
  { slug: '130-highlands', title: '130 Highlands', kind: 'Listing film', length: '1:34', date: '2026-07-02' },
  { slug: '2991-brown-ranch', title: '2991 Brown Ranch Road', kind: 'Listing film', length: '0:46', date: '2026-10-30' },
  { slug: '1768-little-cone', title: '1768 Little Cone', kind: 'Listing film', length: '0:56', date: '2025-09-24' },
  { slug: 'transfer-102', title: 'Transfer 102', kind: 'Vacation rental', length: '1:04', date: '2024-10-07' },
  { slug: '25-meadows', title: '25 Meadows', kind: 'Vacation rental', length: '1:00', date: '2024-09-23' },
  { slug: '135-hood-park', title: '135 Hood Park', kind: 'Vacation rental', length: '0:58', date: '2024-08-23' },
  { slug: 'plaza', title: 'Plaza', kind: 'Listing film', length: '0:43', date: '2024-07-07' },
  { slug: '140-high-country', title: '140 High Country', kind: 'Listing film', length: '0:58', date: '2024-06-12' },
  { slug: 'quantum', title: 'Quantum', kind: 'Vacation rental', length: '1:31', date: '2024-05-21' },
];

export default videos;
