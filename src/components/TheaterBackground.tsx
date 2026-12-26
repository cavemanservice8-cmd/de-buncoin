import React, { useMemo } from 'react';

interface SparkleConfig {
  id: number;
  left: string;
  top: string;
  size: number;
  dur: string;
  delay: string;
  isStar: boolean;
  isWhite: boolean;
}

export const TheaterBackground: React.FC = () => {
  const sparkles = useMemo<SparkleConfig[]>(() => {
    const items: SparkleConfig[] = [];
    for (let i = 0; i < 36; i++) {
      // Deterministic distribution so twinkling stars stay steady across renders
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((i * 1237 + 19381) % 233280) / 233280;
      const r3 = ((i * 5381 + 8831) % 233280) / 233280;
      items.push({
        id: i,
        left: `${(r1 * 96 + 2).toFixed(1)}%`,
        top: `${(r2 * 86 + 3).toFixed(1)}%`,
        size: i % 3 === 0 ? 10 : Math.round(2.5 + r3 * 3.5),
        dur: `${(3.2 + r3 * 4.4).toFixed(1)}s`,
        delay: `${(r2 * 4).toFixed(1)}s`,
        isStar: i % 3 === 0,
        isWhite: i % 2 === 0,
      });
    }
    return items;
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#100826]"
      aria-hidden="true"
    >
      {/* Deep dark purple / midnight indigo backdrop matching design mockup */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 62% at 50% 42%, #391c63 0%, #230f44 48%, #100826 100%)',
        }}
      />

      {/* Subtle diagonal soft stage beams from top center */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[105vw] h-[68vh] opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 46% 68% at 50% 10%, rgba(139, 92, 246, 0.25) 0%, rgba(250, 204, 72, 0.08) 45%, transparent 78%)',
        }}
      />
      <div
        className="absolute -top-16 left-[20%] w-[34vw] h-[80vh] -rotate-[22deg] opacity-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(216, 180, 254, 0.32) 0%, rgba(168, 85, 247, 0.06) 58%, transparent 100%)',
          clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
        }}
      />
      <div
        className="absolute -top-16 right-[20%] w-[34vw] h-[80vh] rotate-[22deg] opacity-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(216, 180, 254, 0.32) 0%, rgba(168, 85, 247, 0.06) 58%, transparent 100%)',
          clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
        }}
      />

      {/* Subtle bottom vignette under cabinet */}
      <div
        className="absolute inset-x-0 bottom-0 h-36"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(12, 6, 28, 0.72) 55%, rgba(6, 3, 16, 0.96) 100%)',
        }}
      />

      {/* Small twinkling yellow & white stars */}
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
            <svg
              width={sp.size}
              height={sp.size}
              viewBox="0 0 24 24"
              fill={sp.isWhite ? '#f8fafc' : '#fde68a'}
            >
              <path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" />
            </svg>
          ) : (
            <span
              className="block rounded-full"
              style={{
                width: sp.size,
                height: sp.size,
                background: sp.isWhite
                  ? 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(226,232,240,0.35) 60%, transparent 100%)'
                  : 'radial-gradient(circle, rgba(254,240,138,0.95) 0%, rgba(250,204,21,0.4) 60%, transparent 100%)',
                boxShadow: sp.isWhite
                  ? '0 0 6px rgba(255, 255, 255, 0.65)'
                  : '0 0 7px rgba(250, 204, 21, 0.65)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};
