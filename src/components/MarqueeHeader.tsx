import React, { useCallback, useEffect, useRef } from 'react';
import { formatWholePoints } from '../utils/format';

interface MarqueeHeaderProps {
  bankBalance: number;
  canWithdraw: boolean;
  isSpinning: boolean;
  isCountingToBank: boolean;
  isHatchActive: boolean;
  isMoviePlaying: boolean;
  isCelebrating: boolean;
  showSpecialWin: boolean;
  isDogSpeaking: boolean;
  onWithdrawStep: () => boolean;
}

const GermanFlag: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 70 46"
    className={`w-7 h-5 sm:w-9 sm:h-6 md:w-11 md:h-7 drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)] shrink-0 ${
      flip ? '-scale-x-100' : ''
    }`}
    aria-hidden="true"
  >
    <g className="flag-flutter" style={{ transformOrigin: '54px 12px' }}>
      <path d="M8,10 Q28,3 48,12 L52,20 Q30,11 10,18 Z" fill="#18181b" />
      <path d="M10,18 Q30,11 52,20 L55,28 Q32,19 12,26 Z" fill="#DD0000" />
      <path d="M12,26 Q32,19 55,28 L58,36 Q34,27 14,34 Z" fill="#FFCE00" />
      <path
        d="M8,10 Q28,3 48,12 L58,36 Q34,27 14,34 Z"
        fill="url(#flag-shade-de)"
        opacity="0.22"
      />
    </g>
    <defs>
      <linearGradient id="flag-shade-de" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#000" />
        <stop offset="45%" stopColor="#fff" />
        <stop offset="100%" stopColor="#000" />
      </linearGradient>
    </defs>
    <line x1="49" y1="6" x2="62" y2="44" stroke="#f5c038" strokeWidth="3" strokeLinecap="round" />
    <circle cx="49" cy="6" r="3" fill="#fff2a6" stroke="#854d0e" strokeWidth="1" />
  </svg>
);

export const MarqueeHeader: React.FC<MarqueeHeaderProps> = ({
  bankBalance,
  canWithdraw,
  isSpinning,
  isCountingToBank,
  isHatchActive,
  isMoviePlaying,
  isCelebrating,
  showSpecialWin,
  isDogSpeaking,
  onWithdrawStep,
}) => {
  const bankFormatted = formatWholePoints(bankBalance, 'Buncoin');

  const holdTimerRef = useRef<number | null>(null);
  const holdingRef = useRef(false);
  const touchActiveRef = useRef(false);
  const onWithdrawStepRef = useRef(onWithdrawStep);

  useEffect(() => {
    onWithdrawStepRef.current = onWithdrawStep;
  }, [onWithdrawStep]);

  const stopHold = useCallback(() => {
    holdingRef.current = false;
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isSpinning || isCountingToBank || isHatchActive || isMoviePlaying) {
      stopHold();
    }
  }, [isCountingToBank, isHatchActive, isMoviePlaying, isSpinning, stopHold]);

  useEffect(() => {
    return () => stopHold();
  }, [stopHold]);

  const startHold = useCallback(() => {
    stopHold();
    holdingRef.current = true;

    const hasMore = onWithdrawStepRef.current();
    if (!hasMore) {
      holdingRef.current = false;
      return;
    }

    // After 300ms hold, transfer 10 Bc repeatedly at an accelerating pace (120ms down to 35ms)
    let tickCount = 0;
    const scheduleNext = (delayMs: number) => {
      holdTimerRef.current = window.setTimeout(() => {
        if (!holdingRef.current) return;
        const stillHasMore = onWithdrawStepRef.current();
        if (!stillHasMore) {
          stopHold();
          return;
        }
        tickCount += 1;
        const nextDelay = Math.max(35, 120 - tickCount * 10);
        scheduleNext(nextDelay);
      }, delayMs);
    };

    scheduleNext(300);
  }, [stopHold]);

  const withdrawDisabled =
    !canWithdraw || isSpinning || isCountingToBank || isHatchActive || isMoviePlaying;

  return (
    <header
      className={`relative z-20 flex flex-col items-center w-full -mb-[2px] ${
        isCelebrating || showSpecialWin ? 'marquee-win-fast' : ''
      }`}
    >
      {/* Large centered speaking dog with speech bubble directly above its head */}
      {isDogSpeaking && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 -translate-x-1/2 top-2.5 sm:top-4 z-50 flex flex-col items-center"
        >
          {/* Speech bubble directly above the dog's head */}
          <div className="relative mb-2 sm:mb-2.5 rounded-2xl border-[3px] border-[#f5c038] bg-[#fffbeb] px-4 py-1.5 sm:px-5 sm:py-2 shadow-[0_10px_28px_rgba(0,0,0,0.85),0_0_24px_rgba(255,214,80,0.65)] whitespace-nowrap">
            <span
              className="relative z-10 text-sm sm:text-lg md:text-xl font-black tracking-tight text-[#7f1d1d]"
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              Zie haben greus gewonnen!
            </span>
            <span
              className="absolute left-1/2 -translate-x-1/2 -bottom-[10px] w-4 h-4 rotate-45 bg-[#fffbeb] border-r-[3px] border-b-[3px] border-[#f5c038]"
              aria-hidden="true"
            />
          </div>

          {/* Large bouncing dog with animated open/close mouth aligned to the real snout */}
          <div className="dog-speaking-bounce relative w-40 h-40 sm:w-52 sm:h-52 md:w-60 md:h-60 select-none">
            <img
              src="/assets/symbols/dog.png"
              alt="Juichend hondje"
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-[0_0_26px_rgba(255,216,90,0.85)] drop-shadow-[0_12px_20px_rgba(0,0,0,0.9)]"
            />

            <svg
              viewBox="0 0 256 256"
              className="dog-mouth-talking pointer-events-none absolute inset-0 w-full h-full"
              style={{ transformOrigin: '50% 60%' }}
              aria-hidden="true"
            >
              <path
                d="M95,153 Q112,162 128,153 Q144,162 161,153 C163,167 151,180 128,180 C105,180 93,167 95,153 Z"
                fill="#30060b"
              />
              <ellipse cx="128" cy="171" rx="14" ry="8" fill="#e86f7c" />
              <path
                d="M128,163 L128,176"
                stroke="#b5404d"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M96,154 Q112,161 128,153 Q144,161 160,154"
                fill="none"
                stroke="#200407"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>

            <img
              src="/assets/symbols/dog.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              className="dog-jaw-talking pointer-events-none absolute inset-0 w-full h-full object-contain"
              style={{
                clipPath:
                  'polygon(37% 59.5%, 43% 62.2%, 50% 59.8%, 57% 62.2%, 63% 59.5%, 64% 64%, 59% 68.5%, 50% 70.2%, 41% 68.5%, 36% 64%)',
              }}
            />
          </div>
        </div>
      )}

      {/* Dog mascot with enlarged golden halo glow perched higher above DE BUNCOIN */}
      <div className="relative z-30 h-[92px] sm:h-[112px] md:h-[138px] lg:h-[148px] w-full flex items-end justify-center pointer-events-none">
        <div className="relative -mb-[6px] sm:-mb-[8px] md:-mb-[10px] lg:-mb-[10px] flex items-center justify-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 sm:-inset-3 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(251, 191, 36, 0.5) 0%, rgba(245, 158, 11, 0.2) 52%, transparent 74%)',
            }}
          />
          <img
            src="/assets/symbols/dog.png"
            alt="Hondje mascotte"
            draggable={false}
            referrerPolicy="no-referrer"
            className="relative w-[136px] h-[136px] sm:w-[164px] sm:h-[164px] md:w-[194px] md:h-[194px] lg:w-[206px] lg:h-[206px] object-contain select-none drop-shadow-[0_0_24px_rgba(255,212,80,0.82)] drop-shadow-[0_8px_14px_rgba(0,0,0,0.92)]"
          />
        </div>
      </div>

      {/* Black & gunmetal nameplate with golden trim and "DE BUNCOIN" flanked by flags */}
      <div className="relative z-20 flex items-center justify-center">
        {showSpecialWin && !isDogSpeaking && (
          <div
            role="status"
            aria-live="assertive"
            className="special-win-banner pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 z-50 rounded-xl px-5 sm:px-7 py-1.5 sm:py-2 flex items-center justify-center whitespace-nowrap"
          >
            <span
              className="gold-jackpot-text text-base sm:text-xl md:text-2xl font-black tracking-[0.04em] leading-none whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Zie haben greus gewonnen!
            </span>
          </div>
        )}

        <div
          className="relative flex items-center justify-center gap-2.5 sm:gap-3.5 px-5 sm:px-8 pt-2 pb-1.5 sm:pt-2.5 sm:pb-2 rounded-t-xl border-x border-t border-amber-400/70"
          style={{
            background:
              'linear-gradient(180deg, #161b26 0%, #0b0f17 65%, #070a10 100%)',
            boxShadow:
              '0 -4px 18px rgba(245, 158, 11, 0.2), inset 0 1px 1px rgba(254, 240, 138, 0.35)',
          }}
        >
          <GermanFlag />
          <h1
            className="gold-jackpot-text font-black uppercase tracking-[0.06em] leading-none text-xl sm:text-2xl md:text-[2.15rem] lg:text-[2.35rem] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            DE BUNCOIN
          </h1>
          <GermanFlag flip />
        </div>
      </div>

      {/* Sleek dark gunmetal bar housing "DE BUNBANK: [bedrag] Buncoin" + blue "Opnemen" button */}
      <div
        className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 w-full max-w-[490px] sm:max-w-[660px] md:max-w-[740px] lg:max-w-[790px] rounded-xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 border border-slate-400/40"
        style={{
          background:
            'linear-gradient(180deg, #323c4e 0%, #1d2534 55%, #121722 100%)',
          boxShadow:
            '0 6px 20px rgba(0,0,0,0.75), inset 0 1px 1px rgba(226,232,240,0.3)',
        }}
      >
        {/* Recessed dark LED screen for De BunBank */}
        <div className="led-screen flex-1 min-w-0 rounded-lg px-3 sm:px-6 py-1.5 sm:py-2 border border-slate-600/60 flex items-center justify-center overflow-hidden">
          <span
            className={`font-bold tracking-[0.04em] text-[13px] sm:text-base md:text-[1.22rem] lg:text-[1.28rem] leading-none whitespace-nowrap tabular-nums ${
              bankBalance > 0 || isCelebrating ? 'led-digits led-digits-win' : 'led-digits'
            }`}
            aria-label={`De BunBank saldo: ${bankFormatted}`}
          >
            <span className="mr-1.5 sm:mr-2">DE BUNBANK:</span>
            {bankFormatted}
          </span>
        </div>

        {/* Blue Opnemen button on the right */}
        <button
          type="button"
          disabled={withdrawDisabled}
          aria-label="Opnemen van De BunBank naar Saldo (10 Bc per klik, vasthouden voor sneller opnemen)"
          onMouseDown={() => {
            if (touchActiveRef.current || withdrawDisabled) return;
            startHold();
          }}
          onMouseUp={stopHold}
          onMouseLeave={stopHold}
          onTouchStart={(e) => {
            if (withdrawDisabled) return;
            e.preventDefault();
            touchActiveRef.current = true;
            startHold();
          }}
          onTouchEnd={() => {
            stopHold();
            window.setTimeout(() => {
              touchActiveRef.current = false;
            }, 300);
          }}
          onTouchCancel={() => {
            stopHold();
            touchActiveRef.current = false;
          }}
          className={`${
            withdrawDisabled
              ? 'btn-blue-gloss opacity-45 grayscale-[35%] cursor-not-allowed'
              : 'btn-blue-gloss-active ring-1 ring-sky-200/80 hover:brightness-110 cursor-pointer'
          } h-8 sm:h-10 md:h-11 px-3.5 sm:px-5 md:px-6 rounded-lg text-xs sm:text-[13px] md:text-sm font-bold tracking-wide text-white border border-sky-200/65 transition-all select-none whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 touch-none`}
        >
          Opnemen
        </button>
      </div>
    </header>
  );
};
