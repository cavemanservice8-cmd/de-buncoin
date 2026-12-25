import React from 'react';
import { RefreshCw } from 'lucide-react';
import { LOW_BALANCE_THRESHOLD } from '../types/slot';
import { formatPoints } from '../utils/format';

interface ControlDeckProps {
  balance: number;
  bet: number;
  lastWin: number;
  isSpinning: boolean;
  isAutoSpin: boolean;
  canDecreaseBet: boolean;
  canIncreaseBet: boolean;
  onSpin: () => void;
  onStop: () => void;
  onDecreaseBet: () => void;
  onIncreaseBet: () => void;
  onMaxBet: () => void;
  onToggleAuto: () => void;
  onTopUp: () => void;
}

export const ControlDeck: React.FC<ControlDeckProps> = ({
  balance,
  bet,
  lastWin,
  isSpinning,
  isAutoSpin,
  canDecreaseBet,
  canIncreaseBet,
  onSpin,
  onStop,
  onDecreaseBet,
  onIncreaseBet,
  onMaxBet,
  onToggleAuto,
  onTopUp,
}) => {
  const showTopUp = balance < LOW_BALANCE_THRESHOLD || balance < bet;

  return (
    <section
      aria-label="Bedieningspaneel"
      className="relative w-full rounded-b-[18px] sm:rounded-b-[24px] p-[6px] sm:p-[8px]"
      style={{
        background:
          'linear-gradient(180deg, #f3d270 0%, #c8870e 45%, #6b3f04 100%)',
        boxShadow: '0 18px 36px rgba(0,0,0,0.88)',
      }}
    >
      {/* Brushed metallic chrome console surface */}
      <div
        className="rounded-b-[13px] sm:rounded-b-[17px] px-2.5 sm:px-5 py-2.5 sm:py-3.5 border-t border-white/50"
        style={{
          background:
            'linear-gradient(180deg, #d4d4d8 0%, #a1a1aa 22%, #71717a 68%, #52525b 100%)',
          boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.45), inset 0 -4px 10px rgba(0,0,0,0.5)',
        }}
      >
        <div className="grid grid-cols-12 gap-x-1.5 sm:gap-x-3 gap-y-2 items-center">
          {/* SALDO LED display */}
          <div className="col-span-6 sm:col-span-3 flex flex-col items-center">
            <span className="text-[10px] sm:text-xs font-extrabold tracking-[0.12em] text-zinc-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.5)] leading-none mb-1">
              SALDO
            </span>
            <div className="led-screen w-full rounded-md sm:rounded-lg px-2 py-1.5 sm:py-2 border border-zinc-700 text-center overflow-hidden">
              <span className="led-digits text-xs sm:text-sm md:text-base font-bold whitespace-nowrap block leading-none">
                {formatPoints(balance, false)} Bc
              </span>
            </div>
            {showTopUp && (
              <button
                type="button"
                onClick={onTopUp}
                className="mt-1 text-[10px] sm:text-[11px] font-semibold text-zinc-950 underline decoration-zinc-800/70 underline-offset-2 hover:text-amber-950 cursor-pointer whitespace-nowrap"
              >
                Saldo aanvullen
              </button>
            )}
          </div>

          {/* WINST LED display */}
          <div className="col-span-6 sm:col-span-3 sm:order-last flex flex-col items-center">
            <span className="text-[10px] sm:text-xs font-extrabold tracking-[0.12em] text-zinc-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.5)] leading-none mb-1">
              WINST
            </span>
            <div className="led-screen w-full rounded-md sm:rounded-lg px-2 py-1.5 sm:py-2 border border-zinc-700 text-center overflow-hidden">
              <span
                className={`text-xs sm:text-sm md:text-base font-bold whitespace-nowrap block leading-none ${
                  lastWin > 0 ? 'led-digits-win' : 'led-digits'
                }`}
              >
                {formatPoints(lastWin, false)} Bc
              </span>
            </div>
            {showTopUp && <span className="hidden sm:block mt-1 h-[15px]" aria-hidden="true" />}
          </div>

          {/* Center tactile arcade buttons */}
          <div className="col-span-12 sm:col-span-6 flex items-center justify-between sm:justify-center gap-1.5 sm:gap-2.5">
            {/* STOP button */}
            <button
              type="button"
              onClick={onStop}
              disabled={!isSpinning && !isAutoSpin}
              className="btn-red-gloss h-10 sm:h-11 px-2.5 sm:px-3.5 rounded-lg text-[11px] sm:text-xs font-extrabold tracking-wider text-white border border-red-300/60 transition-transform cursor-pointer disabled:opacity-65 disabled:cursor-default whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              STOP
            </button>

            {/* INZET (- / display / + / MAX INZET) */}
            <div className="flex flex-col items-center shrink-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onDecreaseBet}
                  disabled={!canDecreaseBet || isSpinning}
                  aria-label="Inzet verlagen"
                  className="btn-gold-gloss w-8 h-9 sm:w-8 sm:h-10 rounded-md text-base font-black text-[#2a1400] border border-amber-100/70 transition-transform cursor-pointer disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  −
                </button>
                <div
                  className="flex flex-col items-center justify-center h-9 sm:h-10 px-1.5 sm:px-2.5 rounded-md border border-amber-100/80 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_3px_6px_rgba(0,0,0,0.45)] min-w-[74px] sm:min-w-[86px]"
                  style={{
                    background:
                      'linear-gradient(180deg, #fff3b0 0%, #f5b726 30%, #b97507 100%)',
                  }}
                >
                  <span className="text-[9px] font-extrabold tracking-wider text-[#3b1e00] leading-none">
                    INZET
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-black tabular-nums text-[#221000] leading-tight whitespace-nowrap">
                    {formatPoints(bet, true)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onIncreaseBet}
                  disabled={!canIncreaseBet || isSpinning}
                  aria-label="Inzet verhogen"
                  className="btn-gold-gloss w-8 h-9 sm:w-8 sm:h-10 rounded-md text-base font-black text-[#2a1400] border border-amber-100/70 transition-transform cursor-pointer disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={onMaxBet}
                disabled={isSpinning || bet >= 20}
                className="mt-1 text-[9px] sm:text-[10px] font-extrabold tracking-wider text-zinc-950 hover:text-amber-950 underline decoration-zinc-800/50 underline-offset-2 cursor-pointer disabled:opacity-45 disabled:cursor-default whitespace-nowrap"
              >
                MAX INZET
              </button>
            </div>

            {/* AUTO toggle button */}
            <button
              type="button"
              onClick={onToggleAuto}
              aria-pressed={isAutoSpin}
              className={`${
                isAutoSpin ? 'btn-blue-gloss-active ring-2 ring-sky-200' : 'btn-blue-gloss'
              } h-10 sm:h-11 px-2.5 sm:px-3.5 rounded-lg text-[11px] sm:text-xs font-extrabold tracking-wider text-white border border-sky-200/60 transition-transform cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200`}
            >
              {isAutoSpin ? 'AUTO AAN' : 'AUTO'}
            </button>

            {/* Large glossy circular green DRAAI button */}
            <div className="btn-chrome-bezel rounded-full p-[4px] sm:p-[5px] shrink-0">
              <button
                type="button"
                onClick={onSpin}
                disabled={isSpinning && !isAutoSpin}
                aria-label="Draai de rollen"
                className="btn-green-spin relative flex flex-col items-center justify-center w-[62px] h-[62px] sm:w-[74px] sm:h-[74px] md:w-[82px] md:h-[82px] rounded-full text-white border border-emerald-200/70 transition-all cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                <RefreshCw
                  className={`w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] ${
                    isSpinning ? 'animate-spin' : ''
                  }`}
                  strokeWidth={2.7}
                />
                <span className="text-[10px] sm:text-[11px] md:text-xs font-black tracking-wider leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
                  DRAAI
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
