import React from 'react';
import { formatWholePoints } from '../utils/format';

interface MarqueeHeaderProps {
  jackpot: number;
  isCelebrating: boolean;
  showSpecialWin: boolean;
  isDogSpeaking: boolean;
}

const GermanFlag: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 70 46"
    className={`w-7 h-5 sm:w-10 sm:h-7 md:w-12 md:h-8 drop-shadow-[0_3px_6px_rgba(0,0,0,0.75)] shrink-0 ${
      flip ? '-scale-x-100' : ''
    }`}
    aria-hidden="true"
  >
    <g className="flag-flutter" style={{ transformOrigin: '54px 12px' }}>
      {/* Black stripe */}
      <path d="M8,10 Q28,3 48,12 L52,20 Q30,11 10,18 Z" fill="#18181b" />
      {/* Red stripe */}
      <path d="M10,18 Q30,11 52,20 L55,28 Q32,19 12,26 Z" fill="#DD0000" />
      {/* Gold stripe */}
      <path d="M12,26 Q32,19 55,28 L58,36 Q34,27 14,34 Z" fill="#FFCE00" />
      {/* Fabric wave shading */}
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
    {/* Gold flagpole */}
    <line x1="49" y1="6" x2="62" y2="44" stroke="#f5c038" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="49" cy="6" r="3.2" fill="#fff2a6" stroke="#854d0e" strokeWidth="1" />
  </svg>
);

const FiligreeScroll: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 84 42"
    className={`hidden sm:block w-12 h-6 md:w-16 md:h-8 shrink-0 ${flip ? '-scale-x-100' : ''}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="filigree-gold" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fff3b0" />
        <stop offset="50%" stopColor="#e5a319" />
        <stop offset="100%" stopColor="#7a4602" />
      </linearGradient>
    </defs>
    <path
      d="M82,34 C66,34 58,28 50,20 C42,12 31,10 24,16 C18,21 20,30 28,31 C34,31 37,26 33,22 M80,38 C52,38 30,36 10,36 C4,36 2,31 7,28 C11,26 14,29 12,32 M56,28 C64,14 74,10 82,12"
      fill="none"
      stroke="url(#filigree-gold)"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
  </svg>
);

export const MarqueeHeader: React.FC<MarqueeHeaderProps> = ({
  jackpot,
  isCelebrating,
  showSpecialWin,
  isDogSpeaking,
}) => {
  const topBulbs = 15;
  const sideBulbs = 2;
  const jackpotFormatted = formatWholePoints(jackpot, 'Buncoin');

  return (
    <header
      className={`relative z-20 flex flex-col items-center w-full -mb-2 sm:-mb-3 ${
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
            {/* Tail pointing straight down to the dog's head */}
            <span
              className="absolute left-1/2 -translate-x-1/2 -bottom-[10px] w-4 h-4 rotate-45 bg-[#fffbeb] border-r-[3px] border-b-[3px] border-[#f5c038]"
              aria-hidden="true"
            />
          </div>

          {/* Large bouncing dog with animated open/close mouth aligned to the real snout */}
          <div className="dog-speaking-bounce relative w-40 h-40 sm:w-52 sm:h-52 md:w-60 md:h-60 select-none">
            {/* Full dog base portrait */}
            <img
              src="/assets/symbols/dog.png"
              alt="Juichend hondje"
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-[0_0_26px_rgba(255,216,90,0.85)] drop-shadow-[0_12px_20px_rgba(0,0,0,0.9)]"
            />

            {/* Dark rosy mouth cavity & cute pink tongue revealed when jaw drops */}
            <svg
              viewBox="0 0 256 256"
              className="dog-mouth-talking pointer-events-none absolute inset-0 w-full h-full"
              style={{ transformOrigin: '50% 60%' }}
              aria-hidden="true"
            >
              {/* Inner dark mouth cavity matching exact smile curve */}
              <path
                d="M95,153 Q112,162 128,153 Q144,162 161,153 C163,167 151,180 128,180 C105,180 93,167 95,153 Z"
                fill="#30060b"
              />
              {/* Cute rosy tongue peeking out inside */}
              <ellipse cx="128" cy="171" rx="14" ry="8" fill="#e86f7c" />
              <path
                d="M128,163 L128,176"
                stroke="#b5404d"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.72"
              />
              {/* Slight upper lip rim shadow */}
              <path
                d="M96,154 Q112,161 128,153 Q144,161 160,154"
                fill="none"
                stroke="#200407"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Real lower-jaw & chin cutout sliding up and down in rhythm with speech */}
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

      {/* Dog emblem perched above "De Buncoin" */}
      <div className="relative z-30 -mb-5 sm:-mb-6 md:-mb-7">
        <img
          src="/assets/symbols/dog.png"
          alt="Hondje mascotte"
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-24 h-24 sm:w-32 sm:h-32 md:w-[148px] md:h-[148px] object-contain select-none drop-shadow-[0_0_18px_rgba(255,212,80,0.65)] drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
        />
      </div>

      {/* "De Buncoin" golden title flanked by German flags */}
      <div className="relative flex items-end justify-center gap-1.5 sm:gap-2.5 -mb-0.5 sm:-mb-1.5 z-40">
        {showSpecialWin && !isDogSpeaking && (
          <div
            role="status"
            aria-live="assertive"
            className="special-win-banner pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1 sm:mb-1.5 z-50 rounded-xl px-3.5 sm:px-6 py-1 sm:py-1.5 flex items-center justify-center whitespace-nowrap"
          >
            <span
              className="gold-jackpot-text text-sm sm:text-lg md:text-2xl font-black tracking-[0.04em] leading-none whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Zie haben greus gewonnen!
            </span>
          </div>
        )}

        <GermanFlag />
        <h1
          className="gold-jackpot-text font-black tracking-[0.04em] leading-none text-xl sm:text-3xl md:text-[2.4rem] whitespace-nowrap"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          De Buncoin
        </h1>
        <GermanFlag flip />
      </div>

      {/* Ornate filigree scrolls + glowing marquee bulb points counter */}
      <div className="flex items-end justify-center gap-0.5 sm:gap-1 w-full px-2">
        <FiligreeScroll />

        <div className="relative rounded-xl sm:rounded-2xl p-[6px] sm:p-[9px] bg-gradient-to-b from-[#7f0d0d] via-[#b91c1c] to-[#5e0808] border-2 border-[#f5c038] shadow-[0_6px_22px_rgba(0,0,0,0.85),0_0_24px_rgba(245,183,38,0.3)] w-full max-w-[330px] sm:max-w-[430px] md:max-w-[490px]">
          {/* Top row marquee bulbs */}
          <div className="absolute -top-[1px] inset-x-2 flex justify-between pointer-events-none">
            {Array.from({ length: topBulbs }).map((_, i) => (
              <span
                key={`t-${i}`}
                className={`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full bg-[#fff3b0] border border-[#b45309] ${
                  i % 2 === 0 ? 'marquee-bulb-a' : 'marquee-bulb-b'
                }`}
              />
            ))}
          </div>

          {/* Bottom row marquee bulbs */}
          <div className="absolute -bottom-[1px] inset-x-2 flex justify-between pointer-events-none">
            {Array.from({ length: topBulbs }).map((_, i) => (
              <span
                key={`b-${i}`}
                className={`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full bg-[#fff3b0] border border-[#b45309] ${
                  i % 2 === 1 ? 'marquee-bulb-a' : 'marquee-bulb-b'
                }`}
              />
            ))}
          </div>

          {/* Left side bulbs */}
          <div className="absolute inset-y-2 left-[1px] flex flex-col justify-around pointer-events-none">
            {Array.from({ length: sideBulbs }).map((_, i) => (
              <span
                key={`l-${i}`}
                className={`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full bg-[#fff3b0] border border-[#b45309] ${
                  i % 2 === 0 ? 'marquee-bulb-b' : 'marquee-bulb-a'
                }`}
              />
            ))}
          </div>

          {/* Right side bulbs */}
          <div className="absolute inset-y-2 right-[1px] flex flex-col justify-around pointer-events-none">
            {Array.from({ length: sideBulbs }).map((_, i) => (
              <span
                key={`r-${i}`}
                className={`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full bg-[#fff3b0] border border-[#b45309] ${
                  i % 2 === 1 ? 'marquee-bulb-b' : 'marquee-bulb-a'
                }`}
              />
            ))}
          </div>

          {/* Recessed LED digital screen */}
          <div className="led-screen relative rounded-lg sm:rounded-xl px-2.5 sm:px-5 py-1.5 sm:py-2 border border-[#451a03] flex items-center justify-center overflow-hidden">
            {/* Subtle ghosted 88 segments behind active numbers */}
            <span
              className="pointer-events-none select-none font-bold tracking-[0.04em] text-[15px] sm:text-xl md:text-[1.5rem] leading-none text-[#4a140c]/55 whitespace-nowrap"
              style={{ fontFamily: 'var(--font-led)' }}
              aria-hidden="true"
            >
              888.888 Buncoin
            </span>
            <span
              className={`absolute inset-0 flex items-center justify-center font-bold tracking-[0.04em] text-[15px] sm:text-xl md:text-[1.5rem] leading-none whitespace-nowrap ${
                isCelebrating ? 'led-digits-win' : 'led-digits'
              }`}
              aria-label={`Huidige Buncoin-teller: ${jackpotFormatted}`}
            >
              {jackpotFormatted}
            </span>
          </div>
        </div>

        <FiligreeScroll flip />
      </div>
    </header>
  );
};
