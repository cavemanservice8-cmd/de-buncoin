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
      {/* Larger cheering & bouncing dog mascot with speech bubble while speaking */}
      {isDogSpeaking && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 -translate-x-1/2 top-11 sm:top-5 md:absolute md:left-2 md:translate-x-0 md:-top-9 z-50 flex items-end gap-1.5 sm:gap-2"
        >
          <img
            src="/assets/symbols/dog.png"
            alt="Juichend hondje"
            draggable={false}
            referrerPolicy="no-referrer"
            className="dog-speaking-bounce w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 object-contain select-none drop-shadow-[0_0_20px_rgba(255,216,90,0.85)] drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]"
          />
          <div
            className="relative mb-7 sm:mb-9 rounded-2xl border-2 border-[#f5c038] bg-[#fffbeb] px-3 py-1.5 sm:px-4 sm:py-2 shadow-[0_8px_22px_rgba(0,0,0,0.75),0_0_18px_rgba(255,214,80,0.5)] whitespace-nowrap"
          >
            {/* Comic speech bubble tail pointing toward the dog */}
            <span
              className="absolute -left-[9px] bottom-2.5 w-3.5 h-3.5 rotate-45 bg-[#fffbeb] border-l-2 border-b-2 border-[#f5c038]"
              aria-hidden="true"
            />
            <span
              className="relative z-10 text-xs sm:text-sm md:text-base font-black tracking-tight text-[#7f1d1d]"
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              Zie haben greus kewonnen!
            </span>
          </div>
        </div>
      )}

      {/* Dog emblem perched above "De Buncoin" */}
      <div className="relative z-30 -mb-2 sm:-mb-3">
        <img
          src="/assets/symbols/dog.png"
          alt="Hondje mascotte"
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-12 h-12 sm:w-16 sm:h-16 md:w-[74px] md:h-[74px] object-contain select-none drop-shadow-[0_0_14px_rgba(255,212,80,0.65)] drop-shadow-[0_5px_8px_rgba(0,0,0,0.85)]"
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
              Zie haben greus kewonnen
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
