import React from 'react';
import { RefreshCw } from 'lucide-react';
import { LOW_BALANCE_THRESHOLD } from '../types/slot';
import { formatPoints } from '../utils/format';

export type CoinSide = 'kop' | 'munt';

interface ControlDeckProps {
  balance: number;
  bet: number;
  lastWin: number;
  gambleAmount: number;
  isGambleActive: boolean;
  isCoinFlipping: boolean;
  selectedCoinSide: CoinSide | null;
  isSpinning: boolean;
  isBonusPending: boolean;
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
  onPickCoin: (side: CoinSide) => void;
  onTakeWin: () => void;
}

const COIN_KOP_SRC = '/assets/symbols/coin_kop.png';
const COIN_MUNT_SRC = '/assets/symbols/coin_munt.png';

export const ControlDeck: React.FC<ControlDeckProps> = ({
  balance,
  bet,
  lastWin,
  gambleAmount,
  isGambleActive,
  isCoinFlipping,
  selectedCoinSide,
  isSpinning,
  isBonusPending,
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
  onPickCoin,
  onTakeWin,
}) => {
  const showTopUp = balance < LOW_BALANCE_THRESHOLD || balance < bet;
  const canPickCoin = isGambleActive && !isCoinFlipping && !isSpinning;
  const canTakeWin = isGambleActive && gambleAmount > 0 && !isCoinFlipping;
  const controlsLocked = isSpinning || isBonusPending || isGambleActive || isCoinFlipping;

  return (
    <section
      aria-label="Bedieningspaneel"
      className="relative w-full rounded-b-[18px] sm:rounded-b-[24px] p-[6px] sm:p-[8px]"
      style={{
        background:
          'linear-gradient(180deg, #f6dc84 0%, #c8870e 45%, #6b3f04 100%)',
        boxShadow: '0 18px 36px rgba(0,0,0,0.88)',
      }}
    >
      {/* Brushed metallic chrome console surface matching mockup */}
      <div
        className="rounded-b-[13px] sm:rounded-b-[17px] px-2.5 sm:px-5 pt-2 sm:pt-2.5 pb-2.5 sm:pb-3.5 border-t border-white/60"
        style={{
          background:
            'linear-gradient(180deg, #e4e6ea 0%, #c5c8cf 20%, #8c9099 72%, #63666f 100%)',
          boxShadow:
            'inset 0 2px 6px rgba(255,255,255,0.55), inset 0 -5px 12px rgba(0,0,0,0.45)',
        }}
      >
        {/* TOP ROW: 3 Digital LED displays with labels underneath */}
        <div className="grid grid-cols-3 gap-2 sm:gap-8 md:gap-12 mb-2.5 sm:mb-3">
          {/* Left: Gokken */}
          <div className="flex flex-col items-center">
            <div className="led-screen w-full max-w-[205px] rounded-md sm:rounded-lg px-2 py-1 sm:py-1.5 border border-zinc-700 text-center overflow-hidden shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]">
              <span
                className={`text-xs sm:text-sm md:text-[15px] font-bold whitespace-nowrap block leading-none tabular-nums ${
                  gambleAmount > 0 ? 'led-digits-win' : 'led-digits'
                }`}
              >
                {formatPoints(gambleAmount, false)} Bc
              </span>
            </div>
            <span
              className="mt-0.5 text-[11px] sm:text-xs md:text-[13px] font-bold text-zinc-900 leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Gokken
            </span>
          </div>

          {/* Middle: Winst */}
          <div className="flex flex-col items-center">
            <div className="led-screen w-full max-w-[205px] rounded-md sm:rounded-lg px-2 py-1 sm:py-1.5 border border-zinc-700 text-center overflow-hidden shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]">
              <span
                className={`text-xs sm:text-sm md:text-[15px] font-bold whitespace-nowrap block leading-none tabular-nums ${
                  lastWin > 0 ? 'led-digits-win' : 'led-digits'
                }`}
              >
                {formatPoints(lastWin, false)} Bc
              </span>
            </div>
            <span
              className="mt-0.5 text-[11px] sm:text-xs md:text-[13px] font-bold text-zinc-900 leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Winst
            </span>
          </div>

          {/* Right: Saldo */}
          <div className="flex flex-col items-center">
            <div className="led-screen w-full max-w-[205px] rounded-md sm:rounded-lg px-2 py-1 sm:py-1.5 border border-zinc-700 text-center overflow-hidden shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]">
              <span className="led-digits text-xs sm:text-sm md:text-[15px] font-bold whitespace-nowrap block leading-none tabular-nums">
                {formatPoints(balance, false)} Bc
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 leading-tight">
              <span
                className="text-[11px] sm:text-xs md:text-[13px] font-bold text-zinc-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Saldo
              </span>
              {showTopUp && !isGambleActive && (
                <button
                  type="button"
                  onClick={onTopUp}
                  className="text-[10px] font-bold text-amber-950 underline decoration-amber-900/70 underline-offset-2 hover:text-black cursor-pointer whitespace-nowrap"
                >
                  Aanvullen
                </button>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Kop, Munt, Neem winst, Inzet (- / display / + / MAX INZET), DRAAI, stacked AUTO & STOP */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-2 sm:gap-x-3 md:gap-x-4">
          {/* Group 1: Kop & Munt round Buncoin buttons */}
          <div className="flex items-start gap-2 sm:gap-3 shrink-0">
            {/* Kop (dog) */}
            <button
              type="button"
              onClick={() => onPickCoin('kop')}
              disabled={!canPickCoin}
              aria-label="Kies Kop (hond)"
              className={`group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 rounded-full transition-all ${
                canPickCoin
                  ? 'cursor-pointer hover:scale-105 active:scale-95'
                  : 'cursor-not-allowed'
              }`}
            >
              <span
                className={`relative flex items-center justify-center rounded-full p-[2px] transition-all ${
                  isGambleActive
                    ? selectedCoinSide === 'kop' && isCoinFlipping
                      ? 'ring-[4px] ring-emerald-200 shadow-[0_0_24px_rgba(74,222,128,1)]'
                      : 'coin-btn-active bg-emerald-400/20'
                    : 'ring-2 ring-zinc-600/40 opacity-45 grayscale-[35%]'
                }`}
              >
                <img
                  src={COIN_KOP_SRC}
                  alt="Kop - Buncoin hond"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-[46px] h-[46px] sm:w-[60px] sm:h-[60px] md:w-[68px] md:h-[68px] rounded-full object-contain select-none"
                />
              </span>
              <span
                className={`mt-1 text-[11px] sm:text-xs font-bold leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.5)] ${
                  isGambleActive ? 'text-zinc-950' : 'text-zinc-800/65'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Kop
              </span>
            </button>

            {/* Munt (1) */}
            <button
              type="button"
              onClick={() => onPickCoin('munt')}
              disabled={!canPickCoin}
              aria-label="Kies Munt (1)"
              className={`group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 rounded-full transition-all ${
                canPickCoin
                  ? 'cursor-pointer hover:scale-105 active:scale-95'
                  : 'cursor-not-allowed'
              }`}
            >
              <span
                className={`relative flex items-center justify-center rounded-full p-[2px] transition-all ${
                  isGambleActive
                    ? selectedCoinSide === 'munt' && isCoinFlipping
                      ? 'ring-[4px] ring-emerald-200 shadow-[0_0_24px_rgba(74,222,128,1)]'
                      : 'coin-btn-active bg-emerald-400/20'
                    : 'ring-2 ring-zinc-600/40 opacity-45 grayscale-[35%]'
                }`}
              >
                <img
                  src={COIN_MUNT_SRC}
                  alt="Munt - Buncoin 1"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-[46px] h-[46px] sm:w-[60px] sm:h-[60px] md:w-[68px] md:h-[68px] rounded-full object-contain select-none"
                />
              </span>
              <span
                className={`mt-1 text-[11px] sm:text-xs font-bold leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.5)] ${
                  isGambleActive ? 'text-zinc-950' : 'text-zinc-800/65'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Munt
              </span>
            </button>
          </div>

          {/* Group 2: Blue 3D "Neem winst" button */}
          <button
            type="button"
            onClick={onTakeWin}
            disabled={!canTakeWin}
            className={`${
              canTakeWin
                ? 'btn-blue-gloss-active ring-2 ring-sky-200/80'
                : 'btn-blue-gloss opacity-70'
            } h-10 sm:h-11 md:h-12 px-3 sm:px-4 md:px-5 rounded-lg text-[11px] sm:text-xs md:text-sm font-extrabold tracking-wide text-white border border-sky-200/65 transition-all cursor-pointer disabled:cursor-default whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200`}
          >
            Neem winst
          </button>

          {/* Group 3: Inzet-regelaar (- / INZET X Buncoin / + with MAX INZET underneath) */}
          <div className="flex flex-col items-center shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onDecreaseBet}
                disabled={!canDecreaseBet || controlsLocked}
                aria-label="Inzet verlagen"
                className="btn-gold-gloss w-7 h-9 sm:w-8 sm:h-10 md:w-9 md:h-11 rounded-md text-base sm:text-lg font-black text-[#2a1400] border border-amber-100/75 transition-transform cursor-pointer disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                −
              </button>
              <div
                className="flex flex-col items-center justify-center h-9 sm:h-10 md:h-11 px-2 sm:px-3 rounded-md border border-amber-100/80 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_3px_6px_rgba(0,0,0,0.45)] min-w-[76px] sm:min-w-[92px]"
                style={{
                  background:
                    'linear-gradient(180deg, #fff3b0 0%, #f5b726 28%, #b97507 100%)',
                }}
              >
                <span className="text-[8px] sm:text-[9px] font-extrabold tracking-wider text-[#3b1e00] leading-none">
                  INZET
                </span>
                <span className="text-[10px] sm:text-xs font-black tabular-nums text-[#221000] leading-tight whitespace-nowrap">
                  {formatPoints(bet, true)}
                </span>
              </div>
              <button
                type="button"
                onClick={onIncreaseBet}
                disabled={!canIncreaseBet || controlsLocked}
                aria-label="Inzet verhogen"
                className="btn-gold-gloss w-7 h-9 sm:w-8 sm:h-10 md:w-9 md:h-11 rounded-md text-base sm:text-lg font-black text-[#2a1400] border border-amber-100/75 transition-transform cursor-pointer disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={onMaxBet}
              disabled={controlsLocked || bet >= 20}
              className="mt-1 text-[9px] sm:text-[10px] font-extrabold tracking-wider text-zinc-950 hover:text-amber-950 underline decoration-zinc-900/60 underline-offset-2 cursor-pointer disabled:opacity-45 disabled:cursor-default whitespace-nowrap"
            >
              MAX INZET
            </button>
          </div>

          {/* Group 4: Large glossy round green DRAAI button */}
          <div className="btn-chrome-bezel rounded-full p-[4px] sm:p-[5px] shrink-0">
            <button
              type="button"
              onClick={onSpin}
              disabled={controlsLocked && !isAutoSpin}
              aria-label="Draai de rollen"
              className="btn-green-spin relative flex flex-col items-center justify-center w-[62px] h-[62px] sm:w-[74px] sm:h-[74px] md:w-[82px] md:h-[82px] rounded-full text-white border border-emerald-200/75 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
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

          {/* Group 5: Stacked AUTO (top, blue) & STOP (bottom, red) */}
          <div className="flex flex-row sm:flex-col gap-1.5 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleAuto}
              aria-pressed={isAutoSpin}
              className={`${
                isAutoSpin ? 'btn-blue-gloss-active ring-2 ring-sky-200' : 'btn-blue-gloss'
              } h-8 sm:h-[34px] md:h-[37px] px-3 sm:px-3.5 md:px-4 rounded-md sm:rounded-lg text-[10px] sm:text-[11px] font-extrabold tracking-wider text-white border border-sky-200/60 transition-transform cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200`}
            >
              {isAutoSpin ? 'AUTO AAN' : 'AUTO'}
            </button>
            <button
              type="button"
              onClick={onStop}
              disabled={!isSpinning && !isAutoSpin}
              className="btn-red-gloss h-8 sm:h-[34px] md:h-[37px] px-3 sm:px-3.5 md:px-4 rounded-md sm:rounded-lg text-[10px] sm:text-[11px] font-extrabold tracking-wider text-white border border-red-200/60 transition-transform cursor-pointer disabled:opacity-65 disabled:cursor-default whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              STOP
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
