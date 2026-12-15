'use client';

import { useEffect, useRef, useState } from 'react';
import { videoSrc, posterSrc, thumbSrc, pickSize } from '../lib/videos';
import { track } from '../lib/track';

const sans = { fontFamily: "'Space Grotesk', sans-serif" };
const serif = { fontFamily: "'Cormorant Garamond', serif" };

// Same cream chip as the home page's "View project" cue.
const PlayCue = ({ length, always = false }) => (
  <span
    aria-hidden="true"
    className={`absolute bottom-4 left-4 md:bottom-6 md:left-6 inline-flex items-center gap-2 bg-[#F5F3F0]/90 backdrop-blur-sm px-4 py-2.5 text-[11px] tracking-[0.2em] uppercase text-[#1A1A1A] transition-all duration-300 ${
      always ? '' : 'md:opacity-0 md:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
    }`}
    style={sans}
  >
    <svg viewBox="0 0 24 24" className="w-2.5 h-2.5 text-[#8B4545]" fill="currentColor"><path d="M6 4l14 8-14 8z" /></svg>
    Play film{length ? <span className="text-[#1A1A1A]/50">{length}</span> : null}
  </span>
);

// Silent loop behind the page hero. Skipped for people who ask for reduced motion.
export function HeroLoop({ slug, poster, alt }) {
  const [motionOk, setMotionOk] = useState(false);
  useEffect(() => {
    setMotionOk(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  return motionOk ? (
    <video
      src={videoSrc(slug)}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      aria-hidden="true"
      className="absolute inset-0 w-full h-full object-cover"
    />
  ) : (
    <img src={poster} alt={alt} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" />
  );
}

// The featured film plays in place, with sound.
export function FeaturedVideo({ video }) {
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);

  const start = () => {
    setPlaying(true);
    track('video_play', { video: video.slug, placement: 'featured' });
    requestAnimationFrame(() => ref.current?.play().catch(() => {}));
  };

  return (
    <div className="relative w-full aspect-video bg-[#1A1A1A]">
      {playing ? (
        <video
          ref={ref}
          src={videoSrc(video.slug, pickSize())}
          poster={posterSrc(video.slug)}
          controls
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full"
        />
      ) : (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 w-full h-full"
          aria-label={`Play ${video.title}, ${video.length}`}
        >
          <img src={posterSrc(video.slug)} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <span className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
          <PlayCue length={video.length} always />
        </button>
      )}
    </div>
  );
}

// The rest, laid out like the services grid. Each opens a player over the page.
export function VideoGrid({ videos, startAt = 2 }) {
  const [open, setOpen] = useState(null);

  const play = (v) => {
    setOpen(v);
    track('video_play', { video: v.slug, placement: 'grid' });
  };

  return (
    <>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-14">
        {videos.map((v, i) => (
          <li key={v.slug}>
            <button
              type="button"
              onClick={() => play(v)}
              className="group block w-full text-left"
              aria-label={`Play ${v.title}, ${v.length}`}
            >
              <span className="relative block aspect-video overflow-hidden bg-[#1A1A1A]">
                <img
                  src={thumbSrc(v.slug)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <PlayCue length={v.length} />
              </span>
              <span className="block mt-5 text-[10px] tracking-[0.2em] text-[#8B4545] tabular-nums" style={sans}>
                {String(i + startAt).padStart(2, '0')}
              </span>
              <span className="block mt-2 text-2xl md:text-3xl font-light text-[#1A1A1A] group-hover:text-[#8B4545] transition-colors" style={serif}>
                {v.title}
              </span>
              <span className="block mt-2 text-xs tracking-[0.15em] uppercase text-[#1A1A1A]/45" style={sans}>
                {v.kind} · {v.length}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open && <VideoModal video={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function VideoModal({ video, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-[90] bg-black/95 flex items-center justify-center p-4 md:p-12"
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="absolute top-4 right-5 text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white py-2"
        style={sans}
      >
        Close
      </button>
      <div className="w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <video
          src={videoSrc(video.slug, pickSize())}
          poster={posterSrc(video.slug)}
          controls
          autoPlay
          playsInline
          className="w-full aspect-video bg-black"
        />
        <p className="mt-4 text-2xl md:text-3xl font-light text-[#F5F3F0]" style={serif}>{video.title}</p>
        <p className="mt-1 text-[11px] tracking-[0.2em] uppercase text-white/50" style={sans}>
          {video.kind} · {video.length}
        </p>
      </div>
    </div>
  );
}
