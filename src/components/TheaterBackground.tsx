import React, { useMemo } from 'react';

interface SparkleConfig {
  id: number;
  left: string;
  top: string;
  size: number;
  dur: string;
  delay: string;
  isStar: boolean;
}

export const TheaterBackground: React.FC = () => {
  const sparkles = useMemo<SparkleConfig[]>(() => {
    const items: SparkleConfig[] = [];
    for (let i = 0; i < 28; i++) {
      // Deterministic pseudo-random distribution so sparkles don't jump on re-render
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((i * 1237 + 19381) % 233280) / 233280;
      const r3 = ((i * 5381 + 8831) % 233280) / 233280;
      items.push({
        id: i,
        left: `${(r1 * 96 + 2).toFixed(1)}%`,
        top: `${(r2 * 82 + 4).toFixed(1)}%`,
        size: i % 4 === 0 ? 10 : Math.round(3 + r3 * 4),
        dur: `${(3.8 + r3 * 4.2).toFixed(1)}s`,
        delay: `${(r2 * 4).toFixed(1)}s`,
        isStar: i % 4 === 0,
      });
    }
    return items;
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#120424]" aria-hidden="true">
      {/* Deep royal violet backdrop with warm stage glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, #4a1c78 0%, #2b0d4d 45%, #120424 100%)',
        }}
      />

      {/* Warm golden overhead spotlight cones */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[110vw] h-[75vh] opacity-55"
        style={{
          background:
            'radial-gradient(ellipse 46% 72% at 50% 10%, rgba(255, 212, 102, 0.36) 0%, rgba(255, 174, 66, 0.12) 48%, transparent 78%)',
        }}
      />
      <div
        className="absolute -top-20 left-[18%] w-[36vw] h-[85vh] -rotate-[20deg] opacity-30"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 232, 160, 0.42) 0%, rgba(255, 200, 100, 0.08) 55%, transparent 100%)',
          clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
        }}
      />
      <div
        className="absolute -top-20 right-[18%] w-[36vw] h-[85vh] rotate-[20deg] opacity-30"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 232, 160, 0.42) 0%, rgba(255, 200, 100, 0.08) 55%, transparent 100%)',
          clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
        }}
      />

      {/* Left draped velvet curtain */}
      <svg
        viewBox="0 0 360 900"
        preserveAspectRatio="none"
        className="absolute inset-y-0 left-0 h-full w-[24vw] min-w-[90px] max-w-[340px] opacity-95"
      >
        <defs>
          <linearGradient id="curtain-l-main" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1b0329" />
            <stop offset="22%" stopColor="#581c6b" />
            <stop offset="40%" stopColor="#260638" />
            <stop offset="62%" stopColor="#6c2378" />
            <stop offset="82%" stopColor="#2e0740" />
            <stop offset="100%" stopColor="#7a2c6e" />
          </linearGradient>
          <linearGradient id="curtain-l-fold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14021f" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#8d3975" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#14021f" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="gold-rope-l" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff0a6" />
            <stop offset="50%" stopColor="#d99a16" />
            <stop offset="100%" stopColor="#6b4000" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L350,0 C285,220 220,390 120,520 C175,660 205,790 220,900 L0,900 Z"
          fill="url(#curtain-l-main)"
        />
        <path d="M25,0 C30,220 18,410 55,540 C38,700 45,820 50,900 L15,900 C8,760 12,620 22,520 C0,340 5,160 0,0 Z" fill="url(#curtain-l-fold)" />
        <path d="M90,0 C85,190 65,375 88,530 C78,680 95,805 110,900 L68,900 C55,790 50,650 68,530 C35,360 55,180 55,0 Z" fill="url(#curtain-l-fold)" />
        <path d="M180,0 C155,185 115,360 112,525 C128,675 150,795 168,900 L130,900 C115,790 95,650 96,525 C88,360 115,175 135,0 Z" fill="url(#curtain-l-fold)" />
        <path d="M295,0 C240,210 175,380 122,520 C145,515 160,515 170,518 C215,380 278,200 340,0 Z" fill="#9c487c" opacity="0.28" />
        {/* Golden tieback rope & tassel */}
        <path d="M0,498 Q62,535 128,518" fill="none" stroke="url(#gold-rope-l)" strokeWidth="14" strokeLinecap="round" />
        <path d="M0,494 Q62,530 128,513" fill="none" stroke="#fff3b0" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        <circle cx="128" cy="522" r="10" fill="url(#gold-rope-l)" />
        <path d="M120,530 L136,530 L143,602 L113,602 Z" fill="url(#gold-rope-l)" />
      </svg>

      {/* Right draped velvet curtain */}
      <svg
        viewBox="0 0 360 900"
        preserveAspectRatio="none"
        className="absolute inset-y-0 right-0 h-full w-[24vw] min-w-[90px] max-w-[340px] opacity-95 -scale-x-100"
      >
        <path
          d="M0,0 L350,0 C285,220 220,390 120,520 C175,660 205,790 220,900 L0,900 Z"
          fill="url(#curtain-l-main)"
        />
        <path d="M25,0 C30,220 18,410 55,540 C38,700 45,820 50,900 L15,900 C8,760 12,620 22,520 C0,340 5,160 0,0 Z" fill="url(#curtain-l-fold)" />
        <path d="M90,0 C85,190 65,375 88,530 C78,680 95,805 110,900 L68,900 C55,790 50,650 68,530 C35,360 55,180 55,0 Z" fill="url(#curtain-l-fold)" />
        <path d="M180,0 C155,185 115,360 112,525 C128,675 150,795 168,900 L130,900 C115,790 95,650 96,525 C88,360 115,175 135,0 Z" fill="url(#curtain-l-fold)" />
        <path d="M295,0 C240,210 175,380 122,520 C145,515 160,515 170,518 C215,380 278,200 340,0 Z" fill="#9c487c" opacity="0.28" />
        <path d="M0,498 Q62,535 128,518" fill="none" stroke="url(#gold-rope-l)" strokeWidth="14" strokeLinecap="round" />
        <path d="M0,494 Q62,530 128,513" fill="none" stroke="#fff3b0" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        <circle cx="128" cy="522" r="10" fill="url(#gold-rope-l)" />
        <path d="M120,530 L136,530 L143,602 L113,602 Z" fill="url(#gold-rope-l)" />
      </svg>

      {/* Bottom stage floor vignette */}
      <div
        className="absolute inset-x-0 bottom-0 h-32"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(16, 4, 30, 0.72) 55%, rgba(8, 2, 16, 0.96) 100%)',
        }}
      />

      {/* Subtle floating golden bokeh & starburst sparkles */}
      {sparkles.map((sp) => (
        <div
          key={sp.id}
          className="stage-sparkle absolute"
          style={
            {
              left: sp.left,
              top: sp.top,
              '--dur': sp.dur,
              '--delay': sp.delay,
            } as React.CSSProperties
          }
        >
          {sp.isStar ? (
            <svg width={sp.size} height={sp.size} viewBox="0 0 24 24" fill="#ffe799">
              <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
            </svg>
          ) : (
            <span
              className="block rounded-full"
              style={{
                width: sp.size,
                height: sp.size,
                background:
                  'radial-gradient(circle, rgba(255,244,180,0.95) 0%, rgba(255,196,61,0.45) 55%, transparent 100%)',
                boxShadow: '0 0 8px rgba(255, 212, 92, 0.7)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};
