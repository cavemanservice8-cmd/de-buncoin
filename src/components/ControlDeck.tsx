import React from 'react';
import { RefreshCw } from 'lucide-react';
import { LOW_BALANCE_THRESHOLD } from '../types/slot';
import { formatPoints } from '../utils/format';

export type CoinSide = 'kop' | 'munt';
export type CoinFlipPhase = 'idle' | 'choosing' | 'flipping' | 'won' | 'lost';

interface ControlDeckProps {
  balance: number;
  bet: number;
  lastWin: number;
  gambleAmount: number;
  coinFlipPhase: CoinFlipPhase;
  lastCoinOutcome: CoinSide | null;
  isSpinning: boolean;
  isBonusPending: boolean;
  isCountingToBank: boolean;
  isHatchActive: boolean;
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
  coinFlipPhase,
  lastCoinOutcome,
  isSpinning,
  isBonusPending,
  isCountingToBank,
  isHatchActive,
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
  const showTopUp = !isHatchActive && (balance < LOW_BALANCE_THRESHOLD || balance < bet);
  const isGambleActive =
    coinFlipPhase === 'choosing' ||
    coinFlipPhase === 'flipping' ||
    coinFlipPhase === 'won' ||
    coinFlipPhase === 'lost';
  const isWaitingForChoice = coinFlipPhase === 'choosing' || coinFlipPhase === 'won';
  const isCoinFlipping = coinFlipPhase === 'flipping';
  const canPickCoin = isWaitingForChoice && !isSpinning && !isCountingToBank && !isHatchActive;
  const canCashOutBalance =
    !isSpinning && !isCountingToBank && !isHatchActive && !isGambleActive && balance > 100;
  const canTakeWin =
    (!isSpinning && !isCountingToBank && !isHatchActive && isWaitingForChoice && gambleAmount > 0) ||
    canCashOutBalance;
  const controlsLocked =
    isSpinning || isBonusPending || isGambleActive || isCountingToBank || isHatchActive;

  const getCoinRingClass = (side: CoinSide) => {
    if (coinFlipPhase === 'idle') {
      return 'ring-1 ring-slate-400/35 opacity-80';
    }
    if (coinFlipPhase === 'flipping') {
      return side === 'kop' ? 'coin-chase-kop' : 'coin-chase-munt';
    }
    if (coinFlipPhase === 'lost') {
      return lastCoinOutcome === side
        ? 'bg-red-500/30 ring-[4px] ring-red-400 shadow-[0_0_22px_rgba(248,113,113,0.95)]'
        : 'ring-1 ring-slate-500/40 opacity-50 grayscale-[35%]';
    }
    // Active choice ('choosing' or 'won'): rapidly alternate green rings every 150ms
    return side === 'kop' ? 'coin-blink-kop' : 'coin-blink-munt';
  };

  return (
    <section
      aria-label="Bedieningspaneel"
      className="cabinet-console-surface relative w-full rounded-b-[18px] sm:rounded-b-[24px] border-x border-b border-slate-300/35 border-t border-t-slate-400/40 px-3 sm:px-6 md:px-7 pt-2.5 sm:pt-3.5 pb-3 sm:pb-4 shadow-[0_22px_44px_rgba(0,0,0,0.88)]"
    >
      {/* TOP ROW: 3 sleek dark digital LED displays with yellow digits & uppercase labels */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-8 md:gap-12 mb-3 sm:mb-4">
        {/* Left: GOKKEN */}
        <div className="flex flex-col items-center">
          <div className="led-screen w-full max-w-[245px] rounded-md sm:rounded-lg px-2.5 py-1.5 sm:py-2 border border-slate-600/65 text-center overflow-hidden">
            <span
              className={`text-xs sm:text-base md:text-[17px] font-bold whitespace-nowrap block leading-none tabular-nums ${
                gambleAmount > 0 ? 'led-digits led-digits-win' : 'led-digits'
              }`}
            >
              {formatPoints(gambleAmount, false)} Bc
            </span>
          </div>
          <span className="mt-1 text-[10px] sm:text-xs font-bold tracking-[0.1em] uppercase text-slate-200 leading-none">
            GOKKEN
          </span>
        </div>

        {/* Middle: WINST */}
        <div className="flex flex-col items-center">
          <div className="led-screen w-full max-w-[245px] rounded-md sm:rounded-lg px-2.5 py-1.5 sm:py-2 border border-slate-600/65 text-center overflow-hidden">
            <span
              className={`text-xs sm:text-base md:text-[17px] font-bold whitespace-nowrap block leading-none tabular-nums ${
                lastWin > 0 ? 'led-digits led-digits-win' : 'led-digits'
              }`}
            >
              {formatPoints(lastWin, false)} Bc
            </span>
          </div>
          <span className="mt-1 text-[10px] sm:text-xs font-bold tracking-[0.1em] uppercase text-slate-200 leading-none">
            WINST
          </span>
        </div>

        {/* Right: SALDO */}
        <div className="flex flex-col items-center">
          <div className="led-screen w-full max-w-[245px] rounded-md sm:rounded-lg px-2.5 py-1.5 sm:py-2 border border-slate-600/65 text-center overflow-hidden">
            <span className="led-digits text-xs sm:text-base md:text-[17px] font-bold whitespace-nowrap block leading-none tabular-nums">
              {formatPoints(balance, false)} Bc
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 leading-none">
            <span className="text-[10px] sm:text-xs font-bold tracking-[0.1em] uppercase text-slate-200">
              SALDO
            </span>
            {showTopUp && !isGambleActive && (
              <button
                type="button"
                onClick={onTopUp}
                className="text-[10px] sm:text-[11px] font-bold text-amber-300 underline decoration-amber-300/70 underline-offset-2 hover:text-amber-100 cursor-pointer whitespace-nowrap"
              >
                Aanvullen
              </button>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM ROW: KOP, MUNT, Neem winst, Inzet (- / INZET / + & MAX INZET), DRAAI, stacked AUTO & STOP */}
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-2 sm:gap-x-3 md:gap-x-5">
        {/* Group 1: KOP (silver dog coin) & MUNT (gold 1 coin) */}
        <div className="flex items-start gap-2.5 sm:gap-3.5 shrink-0">
          {/* KOP */}
          <button
            type="button"
            onClick={() => onPickCoin('kop')}
            disabled={!canPickCoin}
            aria-label="Kies Kop (hond)"
            className={`group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 rounded-full transition-transform ${
              canPickCoin
                ? 'cursor-pointer hover:scale-105 active:scale-95'
                : 'cursor-not-allowed'
            }`}
          >
            <span
              className={`relative flex items-center justify-center rounded-full p-[3px] ${getCoinRingClass(
                'kop',
              )}`}
            >
              <img
                src={COIN_KOP_SRC}
                alt="Kop - Buncoin hond"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-[50px] h-[50px] sm:w-[64px] sm:h-[64px] md:w-[74px] md:h-[74px] lg:w-[78px] lg:h-[78px] rounded-full object-contain select-none grayscale contrast-[1.08] brightness-[1.05]"
              />
            </span>
            <span
              className={`mt-1 text-[10px] sm:text-xs font-bold tracking-[0.08em] uppercase leading-none ${
                isWaitingForChoice || isCoinFlipping ? 'text-emerald-300' : 'text-slate-200'
              }`}
            >
              KOP
            </span>
          </button>

          {/* MUNT */}
          <button
            type="button"
            onClick={() => onPickCoin('munt')}
            disabled={!canPickCoin}
            aria-label="Kies Munt (1)"
            className={`group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 rounded-full transition-transform ${
              canPickCoin
                ? 'cursor-pointer hover:scale-105 active:scale-95'
                : 'cursor-not-allowed'
            }`}
          >
            <span
              className={`relative flex items-center justify-center rounded-full p-[3px] ${getCoinRingClass(
                'munt',
              )}`}
            >
              <img
                src={COIN_MUNT_SRC}
                alt="Munt - Buncoin 1"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-[50px] h-[50px] sm:w-[64px] sm:h-[64px] md:w-[74px] md:h-[74px] lg:w-[78px] lg:h-[78px] rounded-full object-contain select-none"
              />
            </span>
            <span
              className={`mt-1 text-[10px] sm:text-xs font-bold tracking-[0.08em] uppercase leading-none ${
                isWaitingForChoice || isCoinFlipping ? 'text-emerald-300' : 'text-slate-200'
              }`}
            >
              MUNT
            </span>
          </button>
        </div>

        {/* Group 2: Glowing blue "Neem winst" button */}
        <button
          type="button"
          onClick={onTakeWin}
          disabled={!canTakeWin}
          className={`${
            canTakeWin
              ? 'btn-blue-gloss-active ring-2 ring-sky-200/85'
              : 'btn-blue-gloss opacity-80'
          } h-10 sm:h-12 md:h-[52px] px-3.5 sm:px-5 md:px-6 rounded-lg text-xs sm:text-sm md:text-[15px] font-bold tracking-wide text-white border border-sky-200/65 transition-all cursor-pointer disabled:cursor-default whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200`}
        >
          Neem winst
        </button>

        {/* Group 3: Inzet module (- / yellow INZET X Buncoin / + with compact MAX INZET pill below) */}
        <div className="flex flex-col items-center shrink-0 rounded-xl bg-[#101520]/85 border border-slate-500/40 px-2 sm:px-2.5 py-1.5 sm:py-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)]">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onDecreaseBet}
              disabled={!canDecreaseBet || controlsLocked}
              aria-label="Inzet verlagen"
              className="btn-slate-gloss w-8 h-9 sm:w-9 sm:h-10 rounded-md text-base sm:text-lg font-bold text-slate-100 border border-slate-400/45 transition-transform cursor-pointer disabled:opacity-45 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              −
            </button>
            <div
              className="flex flex-col items-center justify-center h-9 sm:h-10 px-3 sm:px-4 rounded-md border border-amber-200/75 shadow-[inset_0_1px_2px_rgba(255,255,255,0.45),0_2px_6px_rgba(0,0,0,0.5)] min-w-[84px] sm:min-w-[104px]"
              style={{
                background:
                  'linear-gradient(180deg, #e5b84b 0%, #b8811c 45%, #7c5209 100%)',
              }}
            >
              <span className="text-[8px] sm:text-[9px] font-extrabold tracking-wider text-[#261400] leading-none">
                INZET
              </span>
              <span className="text-[11px] sm:text-[13px] font-black tabular-nums text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.75)] leading-tight whitespace-nowrap">
                {formatPoints(bet, true)}
              </span>
            </div>
            <button
              type="button"
              onClick={onIncreaseBet}
              disabled={!canIncreaseBet || controlsLocked}
              aria-label="Inzet verhogen"
              className="btn-slate-gloss w-8 h-9 sm:w-9 sm:h-10 rounded-md text-base sm:text-lg font-bold text-slate-100 border border-slate-400/45 transition-transform cursor-pointer disabled:opacity-45 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={onMaxBet}
            disabled={controlsLocked || bet >= 20}
            className="btn-slate-gloss mt-1.5 px-3.5 py-0.5 rounded-md border border-slate-400/40 text-[9px] sm:text-[10px] font-bold tracking-wider text-slate-200 hover:text-amber-200 cursor-pointer disabled:opacity-45 disabled:cursor-default whitespace-nowrap"
          >
            MAX INZET
          </button>
        </div>

        {/* Group 4: Large glossy glowing green DRAAI button */}
        <div className="btn-chrome-bezel rounded-full p-[4px] sm:p-[5px] shrink-0 border border-slate-400/40">
          <button
            type="button"
            onClick={onSpin}
            disabled={controlsLocked && !isAutoSpin}
            aria-label="Draai de rollen"
            className="btn-green-spin relative flex flex-col items-center justify-center w-[68px] h-[68px] sm:w-[80px] sm:h-[80px] md:w-[88px] md:h-[88px] lg:w-[92px] lg:h-[92px] rounded-full text-white border border-emerald-200/75 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <RefreshCw
              className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] ${
                isSpinning ? 'animate-spin' : ''
              }`}
              strokeWidth={2.7}
            />
            <span className="text-[10px] sm:text-xs font-black tracking-wider leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
              DRAAI
            </span>
          </button>
        </div>

        {/* Group 5: Stacked blue AUTO (top) & red STOP (bottom) */}
        <div className="flex flex-row sm:flex-col gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAuto}
            aria-pressed={isAutoSpin}
            className={`${
              isAutoSpin ? 'btn-blue-gloss-active ring-2 ring-sky-200' : 'btn-blue-gloss'
            } h-9 sm:h-[36px] md:h-[40px] px-3.5 sm:px-5 rounded-md sm:rounded-lg text-[11px] sm:text-xs font-extrabold tracking-wider text-white border border-sky-200/60 transition-transform cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200`}
          >
            {isAutoSpin ? 'AUTO AAN' : 'AUTO'}
          </button>
          <button
            type="button"
            onClick={onStop}
            disabled={!isSpinning && !isAutoSpin}
            className="btn-red-gloss h-9 sm:h-[36px] md:h-[40px] px-3.5 sm:px-5 rounded-md sm:rounded-lg text-[11px] sm:text-xs font-extrabold tracking-wider text-white border border-red-200/60 transition-transform cursor-pointer disabled:opacity-65 disabled:cursor-default whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            STOP
          </button>
        </div>
      </div>
    </section>
  );
};
