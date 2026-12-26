import React, { useMemo, useState } from 'react';
import {
  LEFT_INDICATORS,
  PAYLINES,
  RIGHT_INDICATORS,
  SYMBOLS,
  type SymbolId,
  type WinningLine,
} from '../types/slot';
import { formatPoints } from '../utils/format';
import { SlotSymbol } from './SlotSymbol';

export interface ReelColumnState {
  strip: SymbolId[];
  offsetY: number; // percentage of strip height (0 shows top 3 target symbols)
  transitionMs: number;
  spinning: boolean;
}

interface ReelGridProps {
  reels: ReelColumnState[];
  winningLines: WinningLine[];
  isCelebrating: boolean;
  isSpinning: boolean;
  lastWinBanner: { amount: number; label: string } | null;
  coinOverlay?: React.ReactNode;
}

export const ReelGrid: React.FC<ReelGridProps> = ({
  reels,
  winningLines,
  isCelebrating,
  isSpinning,
  lastWinBanner,
  coinOverlay,
}) => {
  const [hoveredLineId, setHoveredLineId] = useState<number | null>(null);

  const winningLineIds = useMemo(
    () => new Set(winningLines.map((w) => w.lineId)),
    [winningLines],
  );

  const winningPositions = useMemo(() => {
    const map = new Map<string, string>();
    winningLines.forEach((line) => {
      line.positions.forEach((p) => {
        const key = `${p.reel}-${p.row}`;
        if (!map.has(key)) {
          map.set(key, line.color);
        }
      });
    });
    return map;
  }, [winningLines]);

  const activeSvgLines = useMemo(() => {
    if (hoveredLineId !== null) {
      const def = PAYLINES.find((p) => p.id === hoveredLineId);
      return def ? [{ id: def.id, rows: def.rows, color: def.color, matchCount: 5 }] : [];
    }
    if (isSpinning || winningLines.length === 0) return [];
    return winningLines.map((wl) => {
      const def = PAYLINES.find((p) => p.id === wl.lineId)!;
      return {
        id: wl.lineId,
        rows: def.rows,
        color: wl.color,
        matchCount: wl.count,
      };
    });
  }, [hoveredLineId, isSpinning, winningLines]);

  const xCoords = [10, 30, 50, 70, 90];
  const yCoords = [16.67, 50, 83.33];

  const buildPolylinePoints = (
    rows: [number, number, number, number, number],
    limit = 5,
  ) => {
    return rows
      .slice(0, limit)
      .map((row, idx) => `${xCoords[idx]},${yCoords[row]}`)
      .join(' ');
  };

  const renderIndicator = (lineId: number, side: 'left' | 'right') => {
    const isWin = !isSpinning && winningLineIds.has(lineId);
    const isHover = hoveredLineId === lineId;
    const def = PAYLINES.find((p) => p.id === lineId);
    const bgHighlight = isWin || isHover ? def?.color ?? '#fbbf24' : undefined;

    return (
      <button
        key={`${side}-${lineId}`}
        type="button"
        onMouseEnter={() => setHoveredLineId(lineId)}
        onMouseLeave={() => setHoveredLineId(null)}
        onFocus={() => setHoveredLineId(lineId)}
        onBlur={() => setHoveredLineId(null)}
        onClick={() => setHoveredLineId((prev) => (prev === lineId ? null : lineId))}
        title={`Winlijn ${lineId}`}
        aria-label={`Toon winlijn ${lineId}`}
        className={`relative flex items-center justify-center w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] md:w-[25px] md:h-[25px] rounded-full text-[9px] sm:text-[10px] md:text-[11px] font-bold tabular-nums transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
          isWin || isHover
            ? 'scale-115 text-[#1a0500] border border-white/90'
            : 'text-amber-50 border border-[#ffd86b]/85 hover:scale-110'
        }`}
        style={{
          background: bgHighlight
            ? bgHighlight
            : 'radial-gradient(circle at 35% 30%, #7a2c12 0%, #2d0b05 70%, #140402 100%)',
          boxShadow:
            isWin || isHover
              ? `0 0 10px ${bgHighlight}, 0 0 4px #fff`
              : '0 0 6px rgba(255, 200, 80, 0.35), inset 0 1px 2px rgba(255,224,150,0.25)',
        }}
      >
        {lineId}
      </button>
    );
  };

  return (
    <div
      className={`relative w-full rounded-t-[20px] sm:rounded-t-[26px] p-[8px] sm:p-[12px] md:p-[14px] ${
        isCelebrating ? 'marquee-win-fast' : ''
      }`}
      style={{
        background:
          'linear-gradient(180deg, #ffe799 0%, #e5a319 18%, #9b5b05 55%, #d9910b 85%, #6a3800 100%)',
        boxShadow:
          '0 18px 42px rgba(0,0,0,0.85), inset 0 2px 3px rgba(255,250,210,0.75)',
      }}
    >
      {/* Inner crimson marquee band with glowing warm-yellow bulbs */}
      <div
        className="relative rounded-[14px] sm:rounded-[18px] p-[11px] sm:p-[16px] md:p-[18px]"
        style={{
          background:
            'linear-gradient(180deg, #8c0c0c 0%, #b91c1c 16%, #6e0a0a 50%, #991b1b 84%, #5c0707 100%)',
          boxShadow:
            'inset 0 2px 6px rgba(0,0,0,0.75), inset 0 -2px 5px rgba(255,140,80,0.25)',
        }}
      >
        {/* Top bulbs */}
        <div className="pointer-events-none absolute top-[3px] sm:top-[5px] inset-x-4 flex justify-between">
          {Array.from({ length: 19 }).map((_, i) => (
            <span
              key={`rt-${i}`}
              className={`w-[5px] h-[5px] sm:w-[7px] sm:h-[7px] md:w-[8px] md:h-[8px] rounded-full bg-[#fff5c2] border border-[#92400e] ${
                i % 2 === 0 ? 'marquee-bulb-a' : 'marquee-bulb-b'
              }`}
            />
          ))}
        </div>

        {/* Bottom bulbs */}
        <div className="pointer-events-none absolute bottom-[3px] sm:bottom-[5px] inset-x-4 flex justify-between">
          {Array.from({ length: 19 }).map((_, i) => (
            <span
              key={`rb-${i}`}
              className={`w-[5px] h-[5px] sm:w-[7px] sm:h-[7px] md:w-[8px] md:h-[8px] rounded-full bg-[#fff5c2] border border-[#92400e] ${
                i % 2 === 1 ? 'marquee-bulb-a' : 'marquee-bulb-b'
              }`}
            />
          ))}
        </div>

        {/* Left edge bulbs */}
        <div className="pointer-events-none absolute inset-y-5 left-[3px] sm:left-[5px] flex flex-col justify-between">
          {Array.from({ length: 9 }).map((_, i) => (
            <span
              key={`rl-${i}`}
              className={`w-[5px] h-[5px] sm:w-[7px] sm:h-[7px] md:w-[8px] md:h-[8px] rounded-full bg-[#fff5c2] border border-[#92400e] ${
                i % 2 === 0 ? 'marquee-bulb-b' : 'marquee-bulb-a'
              }`}
            />
          ))}
        </div>

        {/* Right edge bulbs */}
        <div className="pointer-events-none absolute inset-y-5 right-[3px] sm:right-[5px] flex flex-col justify-between">
          {Array.from({ length: 9 }).map((_, i) => (
            <span
              key={`rr-${i}`}
              className={`w-[5px] h-[5px] sm:w-[7px] sm:h-[7px] md:w-[8px] md:h-[8px] rounded-full bg-[#fff5c2] border border-[#92400e] ${
                i % 2 === 1 ? 'marquee-bulb-b' : 'marquee-bulb-a'
              }`}
            />
          ))}
        </div>

        {/* Main reel row with left & right payline indicators */}
        <div className="flex items-stretch gap-1 sm:gap-2">
          {/* Left numbered payline circles */}
          <div className="flex flex-col justify-between py-1 sm:py-1.5 shrink-0">
            {LEFT_INDICATORS.map((id) => renderIndicator(id, 'left'))}
          </div>

          {/* Gold-framed 5x3 reel viewport */}
          <div
            className="relative flex-1 rounded-lg sm:rounded-xl p-[3px] sm:p-[4px] overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, #ffe380 0%, #c8870e 50%, #ffdf75 100%)',
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.65)',
            }}
          >
            <div
              className="relative grid grid-cols-5 h-[clamp(145px,30vh,295px)] rounded-md sm:rounded-lg overflow-hidden"
              style={{
                background:
                  'linear-gradient(180deg, #1b052e 0%, #310e54 18%, #3c1263 50%, #2d0b4e 82%, #180428 100%)',
              }}
            >
              {/* 5 spinning vertical reel columns */}
              {reels.map((reel, reelIdx) => {
                const stripLen = reel.strip.length;
                const cellPct = 100 / stripLen;

                return (
                  <div
                    key={reelIdx}
                    className={`relative h-full overflow-hidden ${
                      reelIdx < 4
                        ? 'border-r-[3px] sm:border-r-[3.5px] border-[#e8ad2e]'
                        : ''
                    }`}
                    style={{
                      boxShadow:
                        reelIdx < 4
                          ? 'inset -2px 0 5px rgba(0,0,0,0.55), 1px 0 0 rgba(255,246,190,0.45)'
                          : 'none',
                    }}
                  >
                    {/* Subtle velvet vertical sheen */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(255,220,255,0.22) 48%, rgba(0,0,0,0.55) 100%)',
                      }}
                    />

                    {/* Vertical reel strip */}
                    <div
                      className="absolute inset-x-0 top-0 flex flex-col will-change-transform"
                      style={{
                        height: `${(stripLen / 3) * 100}%`,
                        transform: `translate3d(0, -${reel.offsetY}%, 0)`,
                        transition:
                          reel.transitionMs > 0
                            ? `transform ${reel.transitionMs}ms cubic-bezier(0.25, 0.72, 0.35, 1)`
                            : 'none',
                        filter: reel.spinning ? 'blur(1px)' : 'none',
                      }}
                    >
                      {reel.strip.map((sym, symIdx) => {
                        const isVisibleResult = !reel.spinning && symIdx < 3;
                        const winColor =
                          isVisibleResult && !isSpinning
                            ? winningPositions.get(`${reelIdx}-${symIdx}`)
                            : undefined;

                        return (
                          <div
                            key={`${reelIdx}-${symIdx}`}
                            className="flex items-center justify-center w-full p-1 sm:p-2 md:p-2.5 border-b border-amber-300/20"
                            style={{ height: `${cellPct}%` }}
                          >
                            <div
                              className={`relative flex items-center justify-center w-full h-full max-w-[116px] max-h-[116px] rounded-xl transition-all duration-200 ${
                                winColor
                                  ? 'symbol-win bg-amber-300/18'
                                  : isVisibleResult && winningLines.length > 0 && !isSpinning
                                    ? 'opacity-45'
                                    : ''
                              }`}
                              style={
                                winColor
                                  ? {
                                      boxShadow: `0 0 0 2px ${winColor}, 0 0 18px ${winColor}aa`,
                                    }
                                  : undefined
                              }
                            >
                              <SlotSymbol symbol={sym} className="w-[88%] h-[88%]" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Crisp fixed horizontal row divider lines spanning all 5 reels */}
              <div
                className="pointer-events-none absolute inset-x-0 top-1/3 h-[1.5px] z-[8]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,216,107,0.38) 0%, rgba(255,232,145,0.58) 50%, rgba(255,216,107,0.38) 100%)',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.65)',
                }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-2/3 h-[1.5px] z-[8]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,216,107,0.38) 0%, rgba(255,232,145,0.58) 50%, rgba(255,216,107,0.38) 100%)',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.65)',
                }}
              />

              {/* Top & bottom cylindrical reel window shadows */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-8 sm:h-11 z-10"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(10,2,20,0.85) 0%, rgba(10,2,20,0.28) 55%, transparent 100%)',
                }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 sm:h-11 z-10"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(10,2,20,0.85) 0%, rgba(10,2,20,0.28) 55%, transparent 100%)',
                }}
              />

              {/* Subtle glass sheen across viewport */}
              <div
                className="pointer-events-none absolute inset-0 z-10 opacity-15"
                style={{
                  background:
                    'linear-gradient(115deg, rgba(255,255,255,0.45) 0%, transparent 28%, transparent 72%, rgba(255,235,175,0.18) 100%)',
                }}
              />

              {/* Prominent glowing SVG Payline overlay straight across winning symbols */}
              {activeSvgLines.length > 0 && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full z-20"
                  aria-hidden="true"
                >
                  <defs>
                    <filter id="payline-aura" x="-15%" y="-15%" width="130%" height="130%">
                      <feGaussianBlur stdDeviation="1.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  {activeSvgLines.map((line) => {
                    const fullPts = buildPolylinePoints(line.rows, 5);
                    const winPts = buildPolylinePoints(line.rows, line.matchCount);
                    return (
                      <g key={line.id}>
                        {/* Subtle full-width guide line when partial match */}
                        {line.matchCount < 5 && (
                          <polyline
                            points={fullPts}
                            fill="none"
                            stroke={line.color}
                            strokeWidth="0.9"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            opacity="0.32"
                          />
                        )}
                        {/* Bright glowing outer aura across winning symbols */}
                        <polyline
                          points={winPts}
                          fill="none"
                          stroke={line.color}
                          strokeWidth="3.2"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          opacity="0.65"
                          filter="url(#payline-aura)"
                        />
                        {/* Animated glowing main stroke */}
                        <polyline
                          points={winPts}
                          fill="none"
                          stroke={line.color}
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          className="payline-glow"
                        />
                        {/* Hot white inner core */}
                        <polyline
                          points={winPts}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="0.65"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          opacity="0.95"
                        />
                        {/* Glowing node markers at each winning symbol center */}
                        {line.rows.slice(0, line.matchCount).map((row, idx) => (
                          <circle
                            key={`${line.id}-${idx}`}
                            cx={xCoords[idx]}
                            cy={yCoords[row]}
                            r="1.35"
                            fill="#ffffff"
                            stroke={line.color}
                            strokeWidth="0.9"
                          />
                        ))}
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* Exact per-line win breakdown so every Buncoin is transparent */}
              {!isSpinning && winningLines.length > 0 && (
                <div className="absolute inset-x-0 top-1.5 sm:top-2 flex justify-center z-30 px-2 pointer-events-none">
                  <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 max-w-full rounded-lg bg-[#18052a]/88 border border-amber-300/45 px-2.5 py-1 text-[10px] sm:text-xs text-amber-50 shadow-[0_4px_14px_rgba(0,0,0,0.75)] backdrop-blur-xs">
                    {winningLines.slice(0, 4).map((wl) => (
                      <button
                        key={wl.lineId}
                        type="button"
                        onMouseEnter={() => setHoveredLineId(wl.lineId)}
                        onMouseLeave={() => setHoveredLineId(null)}
                        onClick={() =>
                          setHoveredLineId((prev) =>
                            prev === wl.lineId ? null : wl.lineId,
                          )
                        }
                        className="tabular-nums whitespace-nowrap hover:underline cursor-pointer"
                        style={{ color: wl.color }}
                      >
                        Lijn {wl.lineId}: {wl.count}× {SYMBOLS[wl.symbol].name} (+{formatPoints(wl.payout, true)})
                      </button>
                    ))}
                    {winningLines.length > 4 && (
                      <span className="text-amber-200/80 whitespace-nowrap">
                        +{winningLines.length - 4} meer
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Celebratory Big Win / Jackpot floating banner */}
              {lastWinBanner && !isSpinning && !coinOverlay && (
                <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 flex justify-center z-30 px-2">
                  <div
                    className="flex flex-col items-center rounded-xl border-2 border-[#ffe875] px-4 py-1.5 sm:px-6 sm:py-2 shadow-[0_8px_28px_rgba(0,0,0,0.9),0_0_25px_rgba(255,212,64,0.65)]"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(124,18,18,0.94) 0%, rgba(56,6,6,0.96) 100%)',
                    }}
                  >
                    <span
                      className="gold-jackpot-text text-sm sm:text-lg font-black tracking-wider leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {lastWinBanner.label}
                    </span>
                    <span className="led-digits-win text-base sm:text-xl font-bold tabular-nums leading-tight">
                      + {formatPoints(lastWinBanner.amount, true)}
                    </span>
                  </div>
                </div>
              )}

              {/* In-reel Kop of Munt 3D spinning coin overlay */}
              {coinOverlay}
            </div>
          </div>

          {/* Right numbered payline circles */}
          <div className="flex flex-col justify-between py-1 sm:py-1.5 shrink-0">
            {RIGHT_INDICATORS.map((id) => renderIndicator(id, 'right'))}
          </div>
        </div>
      </div>
    </div>
  );
};
