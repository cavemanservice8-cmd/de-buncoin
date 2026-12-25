import { useCallback, useEffect, useRef, useState } from 'react';
import { Info, Volume2, VolumeX } from 'lucide-react';
import { CelebrationCanvas } from './components/CelebrationCanvas';
import { ControlDeck } from './components/ControlDeck';
import { InfoModal } from './components/InfoModal';
import { MarqueeHeader } from './components/MarqueeHeader';
import { PullLever } from './components/PullLever';
import { type ReelColumnState, ReelGrid } from './components/ReelGrid';
import { TheaterBackground } from './components/TheaterBackground';
import {
  BET_STEPS,
  DEFAULT_BET,
  INITIAL_BALANCE,
  INITIAL_JACKPOT,
  TOPUP_AMOUNT,
  type SymbolId,
  type WinningLine,
} from './types/slot';
import { casinoAudio } from './utils/audio';
import {
  cloneInitialGrid,
  evaluateGrid,
  generateReelGrid,
  generateSpinStrip,
} from './utils/format';
import {
  cancelDogSpeech,
  preloadSpeechVoices,
  speakDogWinPhrase,
} from './utils/speech';

const STORAGE_BALANCE_KEY = 'gouden_jackpot_saldo_pt_v2';
const STORAGE_MUTED_KEY = 'gouden_jackpot_muted_v1';
const STORAGE_JACKPOT_KEY = 'gouden_jackpot_pot_pt_v3';

function loadNumber(key: string, fallback: number, min = 0): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function loadBoolean(key: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function buildIdleReels(grid: SymbolId[][]): ReelColumnState[] {
  return grid.map((col) => ({
    strip: [...col],
    offsetY: 0,
    transitionMs: 0,
    spinning: false,
  }));
}

export default function App() {
  const [balance, setBalance] = useState<number>(() =>
    Math.round(loadNumber(STORAGE_BALANCE_KEY, INITIAL_BALANCE, 0)),
  );
  const [betIndex, setBetIndex] = useState<number>(() => {
    const idx = BET_STEPS.indexOf(DEFAULT_BET);
    return idx >= 0 ? idx : 1;
  });
  const [jackpot, setJackpot] = useState<number>(() =>
    Math.max(
      INITIAL_JACKPOT,
      Math.round(loadNumber(STORAGE_JACKPOT_KEY, INITIAL_JACKPOT, INITIAL_JACKPOT)),
    ),
  );
  const [muted, setMuted] = useState<boolean>(() =>
    loadBoolean(STORAGE_MUTED_KEY, false),
  );

  const [reels, setReels] = useState<ReelColumnState[]>(() =>
    buildIdleReels(cloneInitialGrid()),
  );
  const [isSpinning, setIsSpinning] = useState(false);
  const [isAutoSpin, setIsAutoSpin] = useState(false);
  const [leverPulled, setLeverPulled] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [winningLines, setWinningLines] = useState<WinningLine[]>([]);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [isBigWin, setIsBigWin] = useState(false);
  const [lastWinBanner, setLastWinBanner] = useState<{
    amount: number;
    label: string;
  } | null>(null);
  const [showSpecialWinBanner, setShowSpecialWinBanner] = useState(false);
  const [isDogSpeaking, setIsDogSpeaking] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const currentGridRef = useRef<SymbolId[][]>(cloneInitialGrid());
  const pendingTargetRef = useRef<SymbolId[][] | null>(null);
  const activeBetRef = useRef<number>(DEFAULT_BET);
  const spinTimeoutsRef = useRef<number[]>([]);
  const autoTimeoutRef = useRef<number | null>(null);
  const celebrateTimeoutRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);
  const spinSettledRef = useRef<boolean[]>([true, true, true, true, true]);
  const balanceRef = useRef<number>(balance);
  const autoSpinRef = useRef<boolean>(isAutoSpin);
  const isSpinningRef = useRef<boolean>(isSpinning);
  const mutedRef = useRef<boolean>(muted);

  const bet = BET_STEPS[betIndex];

  useEffect(() => {
    balanceRef.current = balance;
    try {
      window.localStorage.setItem(STORAGE_BALANCE_KEY, String(Math.round(balance)));
    } catch {
      // Ignore storage quota errors
    }
  }, [balance]);

  useEffect(() => {
    autoSpinRef.current = isAutoSpin;
  }, [isAutoSpin]);

  useEffect(() => {
    isSpinningRef.current = isSpinning;
  }, [isSpinning]);

  useEffect(() => {
    preloadSpeechVoices();
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
    casinoAudio.setMuted(muted);
    if (muted) {
      cancelDogSpeech();
    }
    try {
      window.localStorage.setItem(STORAGE_MUTED_KEY, String(muted));
    } catch {
      // Ignore
    }
  }, [muted]);

  // Persist whole-point jackpot counter whenever it changes on spins
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_JACKPOT_KEY, String(Math.round(jackpot)));
    } catch {
      // Ignore storage quota errors
    }
  }, [jackpot]);

  const clearSpinTimers = useCallback(() => {
    spinTimeoutsRef.current.forEach((t) => window.clearTimeout(t));
    spinTimeoutsRef.current = [];
    if (tickIntervalRef.current !== null) {
      window.clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearSpinTimers();
      if (stopSpeechRef.current) {
        stopSpeechRef.current();
        stopSpeechRef.current = null;
      }
      if (autoTimeoutRef.current !== null) window.clearTimeout(autoTimeoutRef.current);
      if (celebrateTimeoutRef.current !== null) window.clearTimeout(celebrateTimeoutRef.current);
    };
  }, [clearSpinTimers]);

  const finishSpin = useCallback(
    (targetGrid: SymbolId[][], wager: number) => {
      // Idempotency guard: prevent double payout if stop + final timer collide
      if (!pendingTargetRef.current) return;
      clearSpinTimers();
      currentGridRef.current = targetGrid;
      pendingTargetRef.current = null;
      setIsSpinning(false);

      const { winningLines: lines, totalWin, isJackpotHit } = evaluateGrid(
        targetGrid,
        wager,
      );

      if (totalWin > 0) {
        setWinningLines(lines);
        setLastWin(totalWin);
        setBalance((prev) => Math.round(prev) + totalWin);
        const triggersSpecialWin = totalWin >= 20;
        setShowSpecialWinBanner(triggersSpecialWin);

        const big = isJackpotHit || totalWin >= wager * 10;
        setIsBigWin(big);
        setIsCelebrating(true);

        if (isJackpotHit) {
          setLastWinBanner({ amount: totalWin, label: 'GROTE WINST!' });
          casinoAudio.playBigWin();
        } else if (big) {
          setLastWinBanner({ amount: totalWin, label: 'MEGA WINST!' });
          casinoAudio.playBigWin();
        } else if (totalWin >= wager * 3) {
          setLastWinBanner({ amount: totalWin, label: 'MOOIE WINST!' });
          casinoAudio.playSmallWin();
        } else {
          setLastWinBanner(null);
          casinoAudio.playSmallWin();
        }

        if (triggersSpecialWin) {
          if (stopSpeechRef.current) {
            stopSpeechRef.current();
          }
          setIsDogSpeaking(true);
          stopSpeechRef.current = speakDogWinPhrase(mutedRef.current, () => {
            setIsDogSpeaking(false);
            stopSpeechRef.current = null;
          });
        }

        if (celebrateTimeoutRef.current !== null) {
          window.clearTimeout(celebrateTimeoutRef.current);
        }
        celebrateTimeoutRef.current = window.setTimeout(() => {
          setIsCelebrating(false);
          setLastWinBanner(null);
        }, big ? 3600 : 2100);
      } else {
        setWinningLines([]);
        setLastWin(0);
        setIsCelebrating(false);
        setLastWinBanner(null);
        setShowSpecialWinBanner(false);
      }
    },
    [clearSpinTimers],
  );

  const startSpin = useCallback(
    (viaLever = false) => {
      if (isSpinningRef.current || infoOpen) return;

      const wager = BET_STEPS[betIndex];
      if (balanceRef.current < wager) {
        setIsAutoSpin(false);
        return;
      }

      if (autoTimeoutRef.current !== null) {
        window.clearTimeout(autoTimeoutRef.current);
        autoTimeoutRef.current = null;
      }
      if (celebrateTimeoutRef.current !== null) {
        window.clearTimeout(celebrateTimeoutRef.current);
        celebrateTimeoutRef.current = null;
      }

      // Trigger lever motion & audio
      setLeverPulled(true);
      window.setTimeout(() => setLeverPulled(false), 320);
      if (viaLever) {
        casinoAudio.playLeverPull();
      } else {
        casinoAudio.playButtonClick();
      }

      setBalance((prev) => Math.max(0, Math.round(prev) - wager));
      const counterIncrement = 2 + Math.floor(Math.random() * 4);
      setJackpot((prev) => Math.round(prev) + counterIncrement);
      setLastWin(0);
      setWinningLines([]);
      if (stopSpeechRef.current) {
        stopSpeechRef.current();
        stopSpeechRef.current = null;
      }
      setIsDogSpeaking(false);
      setIsCelebrating(false);
      setIsBigWin(false);
      setLastWinBanner(null);
      setShowSpecialWinBanner(false);
      setIsSpinning(true);

      const previousGrid = currentGridRef.current;
      const targetGrid = generateReelGrid();
      pendingTargetRef.current = targetGrid;
      activeBetRef.current = wager;
      spinSettledRef.current = [false, false, false, false, false];

      // Build staggered vertical strips: [target0, target1, target2, ...fillers, prev0, prev1, prev2]
      const initialSpinReels: ReelColumnState[] = targetGrid.map((targetCol, reelIdx) => {
        const fillerCount = 14 + reelIdx * 5;
        const fillers = generateSpinStrip(fillerCount);
        const strip = [...targetCol, ...fillers, ...previousGrid[reelIdx]];
        const startOffsetY = ((strip.length - 3) / strip.length) * 100;
        return {
          strip,
          offsetY: startOffsetY,
          transitionMs: 0,
          spinning: true,
        };
      });

      setReels(initialSpinReels);

      // Start rapid retro mechanical spin click loop
      tickIntervalRef.current = window.setInterval(() => {
        casinoAudio.playSpinTick();
      }, 95);

      const stopDurations = [950, 1280, 1610, 1940, 2280];

      // Kick off smooth GPU compositor scroll on next frame
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setReels((prev) =>
            prev.map((reel, idx) => ({
              ...reel,
              offsetY: 0,
              transitionMs: stopDurations[idx],
              spinning: true,
            })),
          );
        });
      });

      // Schedule sequential left-to-right reel stops with bounce & thud
      stopDurations.forEach((duration, reelIdx) => {
        const stopTimer = window.setTimeout(() => {
          if (spinSettledRef.current[reelIdx]) return;
          spinSettledRef.current[reelIdx] = true;
          casinoAudio.playReelStop(reelIdx);

          setReels((prev) =>
            prev.map((reel, idx) =>
              idx === reelIdx
                ? {
                    ...reel,
                    strip: [...targetGrid[reelIdx]],
                    offsetY: 0,
                    transitionMs: 0,
                    spinning: false,
                  }
                : reel,
            ),
          );

          if (reelIdx === 4) {
            finishSpin(targetGrid, wager);
          }
        }, duration);
        spinTimeoutsRef.current.push(stopTimer);
      });
    },
    [betIndex, finishSpin, infoOpen],
  );

  // Quick slam-stop handler when user taps STOP mid-spin
  const handleStop = useCallback(() => {
    casinoAudio.playButtonClick();
    if (autoSpinRef.current) {
      setIsAutoSpin(false);
    }
    if (!isSpinningRef.current || !pendingTargetRef.current) return;

    const targetGrid = pendingTargetRef.current;
    const wager = activeBetRef.current;
    clearSpinTimers();

    setReels((prev) =>
      prev.map((reel, idx) => ({
        ...reel,
        strip: [...targetGrid[idx]],
        offsetY: 0,
        transitionMs: 0,
        spinning: false,
      })),
    );
    spinSettledRef.current = [true, true, true, true, true];
    casinoAudio.playReelStop(4);

    finishSpin(targetGrid, wager);
  }, [clearSpinTimers, finishSpin]);

  // Automatic spin loop scheduler
  useEffect(() => {
    if (!isAutoSpin || isSpinning || infoOpen) return;

    if (balance < bet) {
      setIsAutoSpin(false);
      return;
    }

    const delay = isCelebrating ? (isBigWin ? 2600 : 1400) : 520;
    autoTimeoutRef.current = window.setTimeout(() => {
      startSpin(false);
    }, delay);

    return () => {
      if (autoTimeoutRef.current !== null) {
        window.clearTimeout(autoTimeoutRef.current);
        autoTimeoutRef.current = null;
      }
    };
  }, [balance, bet, infoOpen, isAutoSpin, isBigWin, isCelebrating, isSpinning, startSpin]);

  // Spacebar shortcut to spin or slam-stop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (infoOpen) {
        if (e.key === 'Escape') setInfoOpen(false);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (isSpinningRef.current) {
          handleStop();
        } else {
          startSpin(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStop, infoOpen, startSpin]);

  const handleDecreaseBet = () => {
    casinoAudio.playButtonClick();
    setBetIndex((i) => Math.max(0, i - 1));
  };

  const handleIncreaseBet = () => {
    casinoAudio.playButtonClick();
    setBetIndex((i) => Math.min(BET_STEPS.length - 1, i + 1));
  };

  const handleMaxBet = () => {
    casinoAudio.playButtonClick();
    setBetIndex(BET_STEPS.length - 1);
  };

  const handleToggleAuto = () => {
    casinoAudio.playButtonClick();
    setIsAutoSpin((prev) => !prev);
  };

  const handleTopUp = () => {
    casinoAudio.playTopUp();
    setBalance(TOPUP_AMOUNT);
  };

  return (
    <div className="relative h-dvh w-screen overflow-hidden flex flex-col items-center justify-center px-2 sm:px-6 py-2">
      <TheaterBackground />
      <CelebrationCanvas active={isCelebrating} isBigWin={isBigWin} />

      {/* Top corner subtle utility controls (INFO & Audio Mute) */}
      <div className="fixed top-2.5 right-3 sm:top-4 sm:right-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            casinoAudio.playButtonClick();
            setInfoOpen(true);
          }}
          aria-label="Spelinformatie en uitbetalingstabel"
          className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#24093d]/80 hover:bg-[#3a1261]/90 border border-amber-300/45 text-amber-100 text-xs font-bold tracking-wider shadow-lg backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Info className="w-4 h-4 text-amber-300" />
          <span>INFO</span>
        </button>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Geluid aanzetten' : 'Geluid dempen'}
          title={muted ? 'Geluid aan' : 'Geluid uit'}
          className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#24093d]/80 hover:bg-[#3a1261]/90 border border-amber-300/45 text-amber-200 shadow-lg backdrop-blur-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {muted ? <VolumeX className="w-4 h-4 text-amber-200/70" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
        </button>
      </div>

      {/* Centered Slot Machine Assembly */}
      <main className="relative z-10 flex flex-col items-center w-full max-w-[940px] md:pr-8">
        <MarqueeHeader
          jackpot={jackpot}
          isCelebrating={isCelebrating}
          showSpecialWin={showSpecialWinBanner}
          isDogSpeaking={isDogSpeaking}
        />

        <div className="relative flex items-center justify-center w-full">
          <div className="w-full max-w-[880px]">
            <ReelGrid
              reels={reels}
              winningLines={winningLines}
              isCelebrating={isCelebrating}
              isSpinning={isSpinning}
              lastWinBanner={lastWinBanner}
            />
            <ControlDeck
              balance={balance}
              bet={bet}
              lastWin={lastWin}
              isSpinning={isSpinning}
              isAutoSpin={isAutoSpin}
              canDecreaseBet={betIndex > 0}
              canIncreaseBet={betIndex < BET_STEPS.length - 1}
              onSpin={() => startSpin(false)}
              onStop={handleStop}
              onDecreaseBet={handleDecreaseBet}
              onIncreaseBet={handleIncreaseBet}
              onMaxBet={handleMaxBet}
              onToggleAuto={handleToggleAuto}
              onTopUp={handleTopUp}
            />
          </div>

          <PullLever
            pulled={leverPulled}
            disabled={isSpinning}
            onPull={() => startSpin(true)}
          />
        </div>

        {/* Quiet Dutch entertainment notice */}
        <p className="mt-1.5 sm:mt-2 text-center text-[10px] sm:text-xs text-amber-100/60 tracking-wide whitespace-nowrap">
          Gratis virtueel spel · Alleen voor vermaak · Geen echt geld of prijzen
        </p>
      </main>

      <InfoModal
        open={infoOpen}
        currentBet={bet}
        onClose={() => setInfoOpen(false)}
      />
    </div>
  );
}
