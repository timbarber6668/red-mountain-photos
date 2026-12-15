import Link from 'next/link';
import Breadcrumbs from '../components/Breadcrumbs';
import videos, { videoSrc, posterSrc } from '../lib/videos';
import { FeaturedVideo, VideoGrid, HeroLoop } from './VideoGallery';

const BASE_URL = 'https://redmountainphotos.com';
const URL = `${BASE_URL}/video`;

export const metadata = {
  title: 'Real Estate Video | Telluride Home Tour Films | Red Mountain Photography',
  description:
    'Listing films and vacation rental videos for luxury homes in Telluride, Mountain Village and beyond. Gimbal and drone footage, edited to music.',
  alternates: { canonical: '/video' },
  openGraph: {
    title: 'Real Estate Video by Red Mountain Photography',
    description: 'Listing films and vacation rental videos for luxury homes in Telluride and beyond.',
    url: URL,
    images: [{ url: `${BASE_URL}${posterSrc(videos[0].slug)}` }],
  },
};

const sans = { fontFamily: "'Space Grotesk', sans-serif" };
const serif = { fontFamily: "'Cormorant Garamond', serif" };

// m:ss -> ISO 8601 duration for VideoObject
const isoDuration = (len) => {
  const [m, s] = len.split(':').map(Number);
  return `PT${m}M${s}S`;
};

const schema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Real estate video by Red Mountain Photography',
  itemListElement: videos.map((v, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'VideoObject',
      name: v.title,
      description: `${v.kind} by Red Mountain Photography.`,
      thumbnailUrl: `${BASE_URL}${posterSrc(v.slug)}`,
      contentUrl: videoSrc(v.slug, '4k').startsWith('http') ? videoSrc(v.slug, '4k') : `${BASE_URL}${videoSrc(v.slug, '4k')}`,
      uploadDate: v.date,
      duration: isoDuration(v.length),
    },
  })),
};

export default function VideoPage() {
  const [featured, ...rest] = videos;

  return (
    <div className="bg-[#F5F3F0]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* Hero: same split as the home page. Desktop: text left, silent loop right. Mobile: the loop fills the screen with the title over a dark fade. */}
      <section className="relative flex flex-col md:flex-row overflow-hidden h-[calc(100svh-var(--header-h))] md:h-auto md:min-h-[calc(85vh-var(--header-h))]">
        <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-9 pt-32 bg-gradient-to-t from-black/75 via-black/35 to-transparent md:relative md:inset-auto md:w-2/5 md:flex md:flex-col md:justify-between md:px-16 md:py-16 md:bg-[#F5F3F0] md:bg-none">
          <div className="hidden md:block text-[#1A1A1A]">
            <Breadcrumbs current="Video" />
          </div>
          <div>
            <h1 className="leading-[0.9] tracking-[-0.03em] uppercase" style={{ ...sans, fontWeight: 300 }}>
              <span className="block text-[11vw] text-[#F5F3F0] md:text-[3.8vw] md:text-[#1A1A1A] whitespace-nowrap" style={{ fontWeight: 500 }}>
                Home Tour
              </span>
              <span className="block text-[11vw] text-[#F5F3F0] md:text-[3.8vw] md:text-[#8B4545] whitespace-nowrap" style={{ fontWeight: 300 }}>
                Films
              </span>
            </h1>
            <p className="text-[#F5F3F0]/85 mt-3 md:mt-7 text-sm md:text-lg md:text-[#1A1A1A]/70 leading-relaxed max-w-sm" style={sans}>
              Gimbal and drone films for listings and vacation rentals, about a minute long.
            </p>
          </div>
          <div className="hidden md:flex flex-wrap items-center gap-3" style={sans}>
            <a
              href="#featured"
              data-cta="video-hero-watch"
              className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#8B4545] text-white text-[10px] tracking-[0.2em] uppercase hover:bg-[#1A1A1A] transition-colors duration-300"
            >
              Watch the Films <span aria-hidden="true">↓</span>
            </a>
            <Link
              href="/contact"
              data-cta="video-hero-quote"
              className="inline-flex items-center gap-3 px-7 py-3.5 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] tracking-[0.2em] uppercase hover:bg-[#1A1A1A] hover:text-white transition-colors duration-300"
            >
              Get a Quote
            </Link>
          </div>
        </div>
        <div className="absolute inset-0 md:relative md:inset-auto md:flex-none md:w-3/5">
          <HeroLoop
            slug="130-highlands-loop"
            poster="/images/video/130-highlands-loop.jpg"
            alt="Drone view of a log and stone home in the trees, from the 130 Highlands film"
          />
        </div>
      </section>

      {/* Featured film */}
      <section id="featured" className="bg-white py-20 md:py-24 px-6 md:px-16 border-y border-black/10 scroll-mt-[var(--header-h)]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#8B4545] mb-5" style={sans}>
              Featured film
            </p>
            <h2 className="text-4xl md:text-5xl font-light text-[#1A1A1A]" style={serif}>
              {featured.title}
            </h2>
            <p className="mt-3 text-xs tracking-[0.15em] uppercase text-[#1A1A1A]/45" style={sans}>
              {featured.kind} · {featured.length}
            </p>
          </div>
          <FeaturedVideo video={featured} />
        </div>
      </section>

      {/* More films */}
      <section className="py-20 md:py-24 px-6 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#8B4545] mb-5" style={sans}>
              Recent work
            </p>
            <h2 className="text-4xl md:text-5xl font-light text-[#1A1A1A]" style={serif}>
              More films
            </h2>
          </div>
          <VideoGrid videos={rest} />
        </div>
      </section>

      {/* Closing call to action, same as the home page */}
      <section className="bg-[#1A1A1A] text-[#F5F3F0] py-20 md:py-24 px-6 md:px-16">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#c98282] mb-5" style={sans}>
            Add video
          </p>
          <h2 className="text-4xl md:text-6xl font-light mb-6 leading-tight" style={serif}>
            Film it the same day.
          </h2>
          <p className="text-base text-[#F5F3F0]/70 mb-10 max-w-xl mx-auto" style={sans}>
            Video is shot alongside the photos. Films are delivered in about two weeks, with vertical cuts for social.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center" style={sans}>
            <Link
              href="/contact"
              data-cta="video-closing-quote"
              className="inline-flex items-center justify-center gap-3 px-10 py-4 bg-[#8B4545] text-white text-[11px] tracking-[0.2em] uppercase hover:bg-[#F5F3F0] hover:text-[#1A1A1A] transition-colors duration-300"
            >
              Get a Quote <span aria-hidden="true">→</span>
            </Link>
            <a
              href="tel:+19706700846"
              data-cta="video-closing-call"
              className="inline-flex items-center justify-center gap-3 px-10 py-4 border border-[#F5F3F0]/40 text-[#F5F3F0] text-[11px] tracking-[0.2em] uppercase hover:border-[#F5F3F0] transition-colors duration-300"
            >
              (970) 670-0846
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
