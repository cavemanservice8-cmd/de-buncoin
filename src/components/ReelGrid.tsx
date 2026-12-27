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
import { CoinHatchOverlay, type HatchStage } from './CoinHatchOverlay';
import { type BankMilestone, MilestoneMovieOverlay } from './MilestoneMovieOverlay';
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
  hatchStage: HatchStage;
  hatchTotalCashout: number;
  hatchRemainingBalance: number;
  milestoneMovie: BankMilestone | null;
  muted: boolean;
  volume: number;
  onMilestoneMovieComplete: () => void;
}

export const ReelGrid: React.FC<ReelGridProps> = ({
  reels,
  winningLines,
  isCelebrating,
  isSpinning,
  lastWinBanner,
  hatchStage,
  hatchTotalCashout,
  hatchRemainingBalance,
  milestoneMovie,
  muted,
  volume,
  onMilestoneMovieComplete,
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
        className={`relative flex items-center justify-center w-[20px] h-[20px] sm:w-[23px] sm:h-[23px] md:w-[27px] md:h-[27px] lg:w-[29px] lg:h-[29px] rounded-full text-[9px] sm:text-[10px] md:text-[11px] lg:text-[12px] font-bold tabular-nums transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
          isWin || isHover
            ? 'scale-115 text-[#0f172a] border border-white/95'
            : 'text-slate-100 border border-slate-400/75 hover:scale-110 hover:border-amber-300'
        }`}
        style={{
          background: bgHighlight
            ? bgHighlight
            : 'radial-gradient(circle at 35% 28%, #475569 0%, #1e293b 65%, #0f172a 100%)',
          boxShadow:
            isWin || isHover
              ? `0 0 10px ${bgHighlight}, 0 0 4px #fff`
              : 'inset 0 1px 2px rgba(255,255,255,0.22), 0 1px 3px rgba(0,0,0,0.75)',
        }}
      >
        {lineId}
      </button>
    );
  };

  return (
    <div
      className={`cabinet-metal-shell relative w-full rounded-t-[18px] sm:rounded-t-[24px] border-x border-t border-slate-300/35 p-[7px] sm:p-[11px] md:p-[13px] ${
        isCelebrating ? 'marquee-win-fast' : ''
      }`}
    >
      {/* Cyan accent indicator slits on outer left & right metallic rails */}
      <span
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute left-[2px] top-1/2 -translate-y-1/2 w-[3px] h-14 rounded-full bg-cyan-300/80 shadow-[0_0_8px_rgba(34,211,238,0.85)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute right-[2px] top-1/2 -translate-y-1/2 w-[3px] h-14 rounded-full bg-cyan-300/80 shadow-[0_0_8px_rgba(34,211,238,0.85)]"
      />

      {/* Recessed dark metallic bezel with glowing warm-amber perimeter trim */}
      <div
        className="relative rounded-[12px] sm:rounded-[16px] p-[6px] sm:p-[9px] md:p-[10px] border border-amber-400/75"
        style={{
          background:
            'linear-gradient(180deg, #161d29 0%, #0e131c 50%, #171e2b 100%)',
          boxShadow:
            '0 0 16px rgba(245, 158, 11, 0.2), inset 0 2px 8px rgba(0, 0, 0, 0.9)',
        }}
      >
        {/* Main reel row with left (1-9) & right (10-18) payline tracks */}
        <div className="flex items-stretch gap-1.5 sm:gap-2.5">
          {/* Left numbered payline circles (1-9) */}
          <div className="flex flex-col justify-between py-1 sm:py-1.5 px-1 sm:px-1.5 rounded-lg bg-[#0b1019]/85 border border-slate-500/35 shrink-0">
            {LEFT_INDICATORS.map((id) => renderIndicator(id, 'left'))}
          </div>

          {/* Crisp metallic-framed 5x3 purple reel viewport */}
          <div
            className="relative flex-1 rounded-lg sm:rounded-xl p-[2px] sm:p-[3px] overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, #94a3b8 0%, #475569 35%, #1e293b 65%, #94a3b8 100%)',
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.75)',
            }}
          >
            <div
              className="relative grid grid-cols-5 h-[clamp(162px,33vh,360px)] rounded-md sm:rounded-lg overflow-hidden"
              style={{
                background:
                  'linear-gradient(180deg, #1a0b34 0%, #2d1457 20%, #3a1a6d 50%, #2b1252 80%, #16092c 100%)',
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
                      reelIdx < 4 ? 'border-r border-violet-300/25' : ''
                    }`}
                  >
                    {/* Subtle cylindrical column sheen */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(216,180,254,0.16) 50%, rgba(0,0,0,0.45) 100%)',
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
                            className="flex items-center justify-center w-full p-1 sm:p-2 md:p-2.5"
                            style={{ height: `${cellPct}%` }}
                          >
                            <div
                              className={`relative flex items-center justify-center w-full h-full max-w-[138px] max-h-[138px] rounded-xl transition-all duration-200 ${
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

              {/* Subtle horizontal violet grid lines spanning all 5 reels */}
              <div
                className="pointer-events-none absolute inset-x-0 top-1/3 h-[1px] z-[8] bg-violet-300/25"
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-2/3 h-[1px] z-[8] bg-violet-300/25"
              />

              {/* Top & bottom cylindrical reel window shadows */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-8 sm:h-11 z-10"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(10,4,24,0.8) 0%, rgba(10,4,24,0.22) 55%, transparent 100%)',
                }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 sm:h-11 z-10"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(10,4,24,0.8) 0%, rgba(10,4,24,0.22) 55%, transparent 100%)',
                }}
              />

              {/* Subtle glass reflection */}
              <div
                className="pointer-events-none absolute inset-0 z-10 opacity-12"
                style={{
                  background:
                    'linear-gradient(115deg, rgba(255,255,255,0.4) 0%, transparent 26%, transparent 74%, rgba(216,180,254,0.18) 100%)',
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
                        <polyline
                          points={winPts}
                          fill="none"
                          stroke={line.color}
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          className="payline-glow"
                        />
                        <polyline
                          points={winPts}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="0.65"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          opacity="0.95"
                        />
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

              {/* Exact per-line win breakdown */}
              {!isSpinning && winningLines.length > 0 && (
                <div className="absolute inset-x-0 top-1.5 sm:top-2 flex justify-center z-30 px-2 pointer-events-none">
                  <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 max-w-full rounded-lg bg-[#110824]/90 border border-amber-300/45 px-2.5 py-1 text-[10px] sm:text-xs text-amber-50 shadow-[0_4px_14px_rgba(0,0,0,0.75)] backdrop-blur-xs">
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
              {lastWinBanner && !isSpinning && (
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

              {/* Iron cashout hatch & coin spitter strictly inside the reel window */}
              <CoinHatchOverlay
                stage={hatchStage}
                totalCashout={hatchTotalCashout}
                remainingBalance={hatchRemainingBalance}
              />

              {/* Milestone celebration video strictly inside the 5x3 reel viewport */}
              <MilestoneMovieOverlay
                milestone={milestoneMovie}
                muted={muted}
                volume={volume}
                onComplete={onMilestoneMovieComplete}
              />
            </div>
          </div>

          {/* Right numbered payline circles (10-18) */}
          <div className="flex flex-col justify-between py-1 sm:py-1.5 px-1 sm:px-1.5 rounded-lg bg-[#0b1019]/85 border border-slate-500/35 shrink-0">
            {RIGHT_INDICATORS.map((id) => renderIndicator(id, 'right'))}
          </div>
        </div>
      </div>
    </div>
  );
};
