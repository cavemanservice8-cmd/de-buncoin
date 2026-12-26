import React from 'react';
import { formatPoints } from '../utils/format';
import type { CoinSide } from './ControlDeck';

export type CoinFlipPhase = 'idle' | 'choosing' | 'flipping' | 'won' | 'lost';

interface CoinFlipBonusProps {
  phase: CoinFlipPhase;
  gambleAmount: number;
  visibleSide: CoinSide;
  flipAnimClass: string;
  flipKey: number;
  lastOutcome: CoinSide | null;
}

const COIN_KOP_SRC = '/assets/symbols/coin_kop.png';
const COIN_MUNT_SRC = '/assets/symbols/coin_munt.png';

/**
 * Centered in-reel 3D spinning Buncoin overlay controlled by the
 * Kop, Munt, and Neem winst buttons directly on the control deck.
 */
export const CoinFlipBonus: React.FC<CoinFlipBonusProps> = ({
  phase,
  gambleAmount,
  visibleSide,
  flipAnimClass,
  flipKey,
  lastOutcome,
}) => {
  if (phase === 'idle') return null;

  const formattedGamble = `${formatPoints(gambleAmount, false)} Bc`;
  const staticCoinTransform =
    visibleSide === 'munt' ? 'rotateY(180deg)' : 'rotateY(0deg)';

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#140421]/68 backdrop-blur-[2px] px-3"
    >
      <div className="bonus-modal-enter flex flex-col items-center">
        {/* Crisp top banner */}
        <span
          className="gold-jackpot-text text-lg sm:text-2xl font-black tracking-[0.05em] leading-none mb-2"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Kop of Munt
        </span>

        {/* 3D spinning coin centerpiece */}
        <div className="coin-stage relative flex items-center justify-center w-[104px] h-[104px] sm:w-[136px] sm:h-[136px] md:w-[156px] md:h-[156px]">
          <div
            className={`pointer-events-none absolute inset-1 rounded-full blur-xl transition-opacity duration-300 ${
              phase === 'won'
                ? 'bg-emerald-300/65 opacity-100'
                : phase === 'lost'
                  ? 'bg-red-500/55 opacity-90'
                  : 'bg-amber-300/50 opacity-85'
            }`}
            aria-hidden="true"
          />
          <div
            key={flipKey}
            className={`coin-3d w-full h-full ${
              flipAnimClass ? flipAnimClass : 'coin-idle-glow'
            }`}
            style={flipAnimClass ? undefined : { transform: staticCoinTransform }}
          >
            <img
              src={COIN_KOP_SRC}
              alt="Buncoin Kop (hond)"
              draggable={false}
              referrerPolicy="no-referrer"
              className="coin-face w-full h-full object-contain select-none"
            />
            <img
              src={COIN_MUNT_SRC}
              alt="Buncoin Munt (1)"
              draggable={false}
              referrerPolicy="no-referrer"
              className="coin-face coin-face-back w-full h-full object-contain select-none"
            />
          </div>
        </div>

        {/* Clear outcome / prompt label */}
        <div className="mt-2 rounded-lg border border-amber-300/50 bg-[#18052a]/90 px-3.5 py-1 text-center shadow-[0_6px_18px_rgba(0,0,0,0.85)]">
          {phase === 'choosing' && (
            <span className="text-xs sm:text-sm font-bold text-amber-100 whitespace-nowrap">
              Inzet {formattedGamble} · Kies Kop, Munt of Neem winst
            </span>
          )}
          {phase === 'flipping' && (
            <span className="text-xs sm:text-sm font-bold text-amber-200 animate-pulse whitespace-nowrap">
              De munt draait...
            </span>
          )}
          {phase === 'won' && (
            <span className="text-xs sm:text-sm font-bold text-emerald-300 whitespace-nowrap">
              ✓ {lastOutcome === 'kop' ? 'Kop' : 'Munt'}! Verdubbeld naar {formattedGamble}
            </span>
          )}
          {phase === 'lost' && (
            <span className="text-xs sm:text-sm font-bold text-red-300 whitespace-nowrap">
              ✗ Helaas, het was {lastOutcome === 'kop' ? 'Kop' : 'Munt'} · Winst verloren
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
