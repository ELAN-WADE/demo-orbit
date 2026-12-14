import React, { useEffect, useRef, useState } from 'react';
import { COUNTRY_HUBS } from '../data/orbitsData';
import { removeWhiteCutoutBackdrop } from '../utils/cutoutFilter';

const HERO_GRAPHIC_SRC = '/assets/aistudio/1141521836838845011_38344efa.png';
const HERO_GRAPHIC_SEEDS = [
  [0.58, 0.255],
  [0.52, 0.375],
  [0.56, 0.39],
  [0.63, 0.28],
] as const;

interface CinematicHeroVideoProps {
  selectedCountryId: string;
}

const SCENES = COUNTRY_HUBS.map((hub) => ({
  id: hub.id,
  city: hub.city,
  country: hub.name,
  tagline: hub.tagline,
  airportCode: hub.airportCode,
  image: hub.image,
}));

export const TypewriterHeading: React.FC<{ text: string }> = ({ text }) => {
  const [visibleCount, setVisibleCount] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return text.length;
    }
    return 0;
  });

  useEffect(() => {
    if (visibleCount >= text.length) return;
    const timer = window.setTimeout(() => {
      setVisibleCount((c) => Math.min(text.length, c + 1));
    }, 45);
    return () => window.clearTimeout(timer);
  }, [visibleCount, text]);

  const done = visibleCount >= text.length;

  return (
    <h1
      className="font-display font-bold tracking-tight text-[#193B25]"
      style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
      aria-label={text}
    >
      <span>{text.slice(0, visibleCount)}</span>
      {!done && (
        <span
          aria-hidden="true"
          className="inline-block w-[3px] h-[0.9em] bg-[#397A35] ml-1 align-middle"
        />
      )}
    </h1>
  );
};

export const CinematicHeroVideo: React.FC<CinematicHeroVideoProps> = ({
  selectedCountryId,
}) => {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [streamReady, setStreamReady] = useState(false);
  const [cutoutDataUrl, setCutoutDataUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});

  // Remove solid white rectangular backdrop & pin-hole interior from uploaded cutout asset
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = HERO_GRAPHIC_SRC;
    img.onload = () => {
      if (!active || img.naturalWidth === 0 || img.naturalHeight === 0) return;
      const maxDim = 920;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      removeWhiteCutoutBackdrop(imageData.data, w, h, HERO_GRAPHIC_SEEDS);
      ctx.putImageData(imageData, 0, 0);
      setCutoutDataUrl(offscreen.toDataURL('image/png'));
    };
    return () => {
      active = false;
    };
  }, []);

  // Sync gently when user explicitly picks a country hub
  useEffect(() => {
    const idx = SCENES.findIndex((s) => s.id === selectedCountryId);
    if (idx >= 0) {
      setSceneIndex(idx);
      setProgress(0);
    }
  }, [selectedCountryId]);

  // Preload destination frames for smooth canvas-backed video stream
  useEffect(() => {
    SCENES.forEach((scene) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = scene.image;
      img.onload = () => {
        loadedImagesRef.current[scene.id] = img;
      };
    });
  }, []);

  // Build automatic looping muted video stream from offscreen canvas when supported
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || typeof canvas.captureStream !== 'function') {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      tick += 0.008;
      const current = SCENES[sceneIndex];
      const img = loadedImagesRef.current[current.id];
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#193B25';
      ctx.fillRect(0, 0, w, h);

      if (img && img.complete && img.naturalWidth > 0) {
        const scale = 1.04 + Math.sin(tick) * 0.03;
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = w / h;
        let drawW = w * scale;
        let drawH = h * scale;

        if (imgAspect > canvasAspect) {
          drawH = h * scale;
          drawW = drawH * imgAspect;
        } else {
          drawW = w * scale;
          drawH = drawW / imgAspect;
        }

        const offsetX = (w - drawW) / 2 + Math.cos(tick * 0.7) * 14;
        const offsetY = (h - drawH) / 2 + Math.sin(tick * 0.5) * 10;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    try {
      const stream = canvas.captureStream(24);
      video.srcObject = stream;
      video.muted = true;
      video.play().then(() => setStreamReady(true)).catch(() => {});
    } catch {
      // Fallback photographic drift layer remains active
    }

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [sceneIndex]);

  // Automatically advance destinations smoothly every ~6 seconds
  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setSceneIndex((idx) => (idx + 1) % SCENES.length);
          return 0;
        }
        return prev + 2;
      });
    }, 120);

    return () => window.clearInterval(interval);
  }, []);

  const currentScene = SCENES[sceneIndex];

  return (
    <div className="relative w-full">
      <div
        data-testid="hero-cinematic-video"
        className="relative w-full h-[240px] sm:h-[360px] lg:h-[420px] rounded-2xl overflow-hidden bg-[#193B25]"
      >
        <canvas ref={canvasRef} width={1280} height={600} className="hidden" aria-hidden="true" />

        {/* Smooth automatic photographic crossfade layers */}
        {SCENES.map((scene, idx) => {
          const active = idx === sceneIndex;
          return (
            <img
              key={scene.id}
              src={scene.image}
              alt={`${scene.city}, ${scene.country} — ${scene.tagline}`}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                active ? 'opacity-100 animate-cinematic-drift' : 'opacity-0'
              }`}
            />
          );
        })}

        {/* Autoplaying muted looping video stream */}
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          aria-label="Automatic cinematic tour across African destinations"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            streamReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Directional gradient scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#193B25]/90 via-[#193B25]/25 to-black/15"
        />

        {/* Subtle automatic chapter progress indicator */}
        <div aria-hidden="true" className="absolute top-3.5 sm:top-4 left-4 right-4 z-10 flex items-center gap-1.5">
          {SCENES.map((scene, idx) => (
            <div
              key={scene.id}
              className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden"
            >
              <div
                className="h-full bg-[#F2A83A] transition-all duration-150"
                style={{
                  width:
                    idx < sceneIndex
                      ? '100%'
                      : idx === sceneIndex
                        ? `${progress}%`
                        : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Pure Automatic Destination Title & Tagline */}
        <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 z-10 text-white space-y-1 max-w-[50%] sm:max-w-lg">
          <p className="text-xs font-medium tracking-wide text-[#F2A83A]">
            {currentScene.city}, {currentScene.country} · {currentScene.airportCode}
          </p>
          <h2 className="font-display text-sm sm:text-2xl font-bold leading-snug text-white">
            {currentScene.tagline}
          </h2>
        </div>
      </div>

      {/* Graphic travel illustration bisecting the right edge and upper-right corner of the video frame */}
      <img
        src={cutoutDataUrl ?? HERO_GRAPHIC_SRC}
        alt=""
        aria-hidden="true"
        data-testid="hero-cutout-graphic"
        referrerPolicy="no-referrer"
        className={`pointer-events-none select-none absolute z-20 right-0 -top-7 translate-x-[24%] w-[172px] sm:-top-11 sm:translate-x-[26%] sm:w-[275px] lg:-top-16 lg:translate-x-[28%] lg:w-[355px] xl:translate-x-[33%] xl:w-[380px] h-auto drop-shadow-[0_20px_30px_rgba(25,59,37,0.3)] transition-opacity duration-300 ${
          cutoutDataUrl ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
