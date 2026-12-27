import { useCallback, useEffect, useRef, useState } from 'react';
import { Info, Volume1, Volume2, VolumeX } from 'lucide-react';
import { CelebrationCanvas } from './components/CelebrationCanvas';
import { type HatchStage } from './components/CoinHatchOverlay';
import { type CoinFlipPhase, type CoinSide, ControlDeck } from './components/ControlDeck';
import { InfoModal } from './components/InfoModal';
import { HuntersCounter } from './components/HuntersCounter';
import { MarqueeHeader } from './components/MarqueeHeader';
import { type BankMilestone } from './components/MilestoneMovieOverlay';
import { PullLever } from './components/PullLever';
import { type ReelColumnState, ReelGrid } from './components/ReelGrid';
import { TheaterBackground } from './components/TheaterBackground';
import {
  BET_STEPS,
  DEFAULT_BET,
  INITIAL_BALANCE,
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
const STORAGE_VOLUME_KEY = 'gouden_jackpot_volume_v1';
const STORAGE_BANK_KEY = 'gouden_jackpot_bunbank_v1';
const STORAGE_MILESTONES_KEY = 'gouden_jackpot_bank_milestones_v1';
const BANK_STEP_AMOUNT = 10;
const MILESTONE_BONUS_COINS = 500;

interface BankMilestones {
  m10k: boolean;
  m20k: boolean;
}

function loadMilestones(): BankMilestones {
  try {
    const raw = window.localStorage.getItem(STORAGE_MILESTONES_KEY);
    if (!raw) return { m10k: false, m20k: false };
    const parsed = JSON.parse(raw) as Partial<BankMilestones>;
    return {
      m10k: Boolean(parsed.m10k),
      m20k: Boolean(parsed.m20k),
    };
  } catch {
    return { m10k: false, m20k: false };
  }
}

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
  const [bankBalance, setBankBalance] = useState<number>(() =>
    Math.round(loadNumber(STORAGE_BANK_KEY, 0, 0)),
  );
  const [muted, setMuted] = useState<boolean>(() =>
    loadBoolean(STORAGE_MUTED_KEY, false),
  );
  const [volume, setVolume] = useState<number>(() => {
    const loaded = loadNumber(STORAGE_VOLUME_KEY, 0.8, 0);
    return Math.min(1, Math.max(0, loaded));
  });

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
  const [gambleAmount, setGambleAmount] = useState(0);
  const [coinFlipPhase, setCoinFlipPhase] = useState<CoinFlipPhase>('idle');
  const [lastCoinOutcome, setLastCoinOutcome] = useState<CoinSide | null>(null);
  const [bonusPending, setBonusPending] = useState(false);
  const [isCountingToBank, setIsCountingToBank] = useState(false);
  const [hatchStage, setHatchStage] = useState<HatchStage>('closed');
  const [hatchTotalCashout, setHatchTotalCashout] = useState(0);
  const [topUpTrigger, setTopUpTrigger] = useState(0);
  const [milestones, setMilestones] = useState<BankMilestones>(() => loadMilestones());
  const [milestoneMovie, setMilestoneMovie] = useState<BankMilestone | null>(null);

  const currentGridRef = useRef<SymbolId[][]>(cloneInitialGrid());
  const pendingTargetRef = useRef<SymbolId[][] | null>(null);
  const activeBetRef = useRef<number>(DEFAULT_BET);
  const spinTimeoutsRef = useRef<number[]>([]);
  const autoTimeoutRef = useRef<number | null>(null);
  const celebrateTimeoutRef = useRef<number | null>(null);
  const coinTimersRef = useRef<number[]>([]);
  const coinBlinkIntervalRef = useRef<number | null>(null);
  const countUpIntervalRef = useRef<number | null>(null);
  const hatchTimersRef = useRef<number[]>([]);
  const hatchRollIntervalRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);
  const spinSettledRef = useRef<boolean[]>([true, true, true, true, true]);
  const balanceRef = useRef<number>(balance);
  const bankBalanceRef = useRef<number>(bankBalance);
  const lastWinRef = useRef<number>(0);
  const autoSpinRef = useRef<boolean>(isAutoSpin);
  const isSpinningRef = useRef<boolean>(isSpinning);
  const isCountingRef = useRef<boolean>(false);
  const isHatchActiveRef = useRef<boolean>(false);
  const bonusActiveRef = useRef<boolean>(false);
  const gambleAmountRef = useRef<number>(0);
  const coinPhaseRef = useRef<CoinFlipPhase>('idle');
  const mutedRef = useRef<boolean>(muted);
  const volumeRef = useRef<number>(volume);
  const milestoneMovieRef = useRef<BankMilestone | null>(null);

  const isHatchActive = hatchStage !== 'closed';
  const isMoviePlaying = milestoneMovie !== null;

  const bet = BET_STEPS[betIndex];

  useEffect(() => {
    lastWinRef.current = lastWin;
  }, [lastWin]);

  useEffect(() => {
    bankBalanceRef.current = bankBalance;
    try {
      window.localStorage.setItem(STORAGE_BANK_KEY, String(Math.round(bankBalance)));
    } catch {
      // Ignore storage quota errors
    }
  }, [bankBalance]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MILESTONES_KEY, JSON.stringify(milestones));
    } catch {
      // Ignore storage quota errors
    }
  }, [milestones]);

  useEffect(() => {
    milestoneMovieRef.current = milestoneMovie;
  }, [milestoneMovie]);

  useEffect(() => {
    gambleAmountRef.current = gambleAmount;
  }, [gambleAmount]);

  useEffect(() => {
    coinPhaseRef.current = coinFlipPhase;
  }, [coinFlipPhase]);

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

  // Alternating classic two-tone pling-plong sound synced to the 150ms Kop/Munt blink
  useEffect(() => {
    if (muted || (coinFlipPhase !== 'choosing' && coinFlipPhase !== 'won')) {
      return;
    }

    let isHigh = true;
    const startDelay = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        casinoAudio.playGambleBlinkTick(isHigh);
        isHigh = !isHigh;
      }, 150);
      coinBlinkIntervalRef.current = interval;
    }, coinFlipPhase === 'choosing' ? 540 : 280);

    return () => {
      window.clearTimeout(startDelay);
      if (coinBlinkIntervalRef.current !== null) {
        window.clearInterval(coinBlinkIntervalRef.current);
        coinBlinkIntervalRef.current = null;
      }
    };
  }, [coinFlipPhase, muted]);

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

  useEffect(() => {
    volumeRef.current = volume;
    casinoAudio.setVolume(volume);
    if (volume <= 0) {
      cancelDogSpeech();
    }
    try {
      window.localStorage.setItem(STORAGE_VOLUME_KEY, String(volume));
    } catch {
      // Ignore
    }
  }, [volume]);

  const clearSpinTimers = useCallback(() => {
    spinTimeoutsRef.current.forEach((t) => window.clearTimeout(t));
    spinTimeoutsRef.current = [];
    if (tickIntervalRef.current !== null) {
      window.clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  }, []);

  const clearCoinTimers = useCallback(() => {
    coinTimersRef.current.forEach((t) => window.clearTimeout(t));
    coinTimersRef.current = [];
  }, []);

  const clearCountUpTimer = useCallback(() => {
    if (countUpIntervalRef.current !== null) {
      window.clearInterval(countUpIntervalRef.current);
      countUpIntervalRef.current = null;
    }
    isCountingRef.current = false;
    setIsCountingToBank(false);
  }, []);

  const clearHatchTimers = useCallback(() => {
    hatchTimersRef.current.forEach((t) => window.clearTimeout(t));
    hatchTimersRef.current = [];
    if (hatchRollIntervalRef.current !== null) {
      window.clearInterval(hatchRollIntervalRef.current);
      hatchRollIntervalRef.current = null;
    }
    isHatchActiveRef.current = false;
    setHatchStage('closed');
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearSpinTimers();
      clearCoinTimers();
      clearCountUpTimer();
      clearHatchTimers();
      if (stopSpeechRef.current) {
        stopSpeechRef.current();
        stopSpeechRef.current = null;
      }
      if (autoTimeoutRef.current !== null) window.clearTimeout(autoTimeoutRef.current);
      if (celebrateTimeoutRef.current !== null) window.clearTimeout(celebrateTimeoutRef.current);
      if (topUpTimeoutRef.current !== null) window.clearTimeout(topUpTimeoutRef.current);
    };
  }, [clearCoinTimers, clearCountUpTimer, clearHatchTimers, clearSpinTimers]);

  const startBankCountUp = useCallback(
    (amount: number, includeGamble: boolean) => {
      const safeTotal = Math.round(amount);
      if (safeTotal <= 0) return;

      if (countUpIntervalRef.current !== null) {
        window.clearInterval(countUpIntervalRef.current);
        countUpIntervalRef.current = null;
      }

      isCountingRef.current = true;
      setIsCountingToBank(true);

      // Step 1 Bc per 40ms for wins <= 50 Bc; scale to 2 or 5 Bc per 40ms above 50 Bc so large wins feel brisk
      const stepSize = safeTotal > 150 ? 5 : safeTotal > 50 ? 2 : 1;
      let remaining = safeTotal;
      let tickIdx = 0;

      countUpIntervalRef.current = window.setInterval(() => {
        const delta = Math.min(stepSize, remaining);
        remaining -= delta;

        const nextWin = Math.max(0, Math.round(lastWinRef.current) - delta);
        lastWinRef.current = nextWin;
        setLastWin(nextWin);

        if (includeGamble) {
          const nextGamble = Math.max(0, Math.round(gambleAmountRef.current) - delta);
          gambleAmountRef.current = nextGamble;
          setGambleAmount(nextGamble);
        }

        const nextBank = Math.round(bankBalanceRef.current) + delta;
        bankBalanceRef.current = nextBank;
        setBankBalance(nextBank);

        casinoAudio.playCountUpTick(tickIdx);
        tickIdx += 1;

        if (remaining <= 0) {
          if (countUpIntervalRef.current !== null) {
            window.clearInterval(countUpIntervalRef.current);
            countUpIntervalRef.current = null;
          }
          lastWinRef.current = 0;
          setLastWin(0);
          if (includeGamble) {
            gambleAmountRef.current = 0;
            setGambleAmount(0);
          }
          isCountingRef.current = false;
          setIsCountingToBank(false);
        }
      }, 40);
    },
    [],
  );

  // Trigger milestone movie once at 10.000 Buncoin in De BunBank and repeat once at 20.000 Buncoin
  useEffect(() => {
    if (
      isCountingToBank ||
      isSpinning ||
      bonusPending ||
      isHatchActive ||
      milestoneMovie !== null
    ) {
      return;
    }

    let nextMilestone: BankMilestone | null = null;
    if (bankBalance >= 10000 && !milestones.m10k) {
      nextMilestone = 10000;
      setMilestones((prev) => ({ ...prev, m10k: true }));
    } else if (bankBalance >= 20000 && !milestones.m20k) {
      nextMilestone = 20000;
      setMilestones((prev) => ({ ...prev, m20k: true }));
    }

    if (nextMilestone !== null) {
      if (stopSpeechRef.current) {
        stopSpeechRef.current();
        stopSpeechRef.current = null;
      }
      cancelDogSpeech();
      setIsDogSpeaking(false);
      setShowSpecialWinBanner(false);
      setLastWinBanner(null);
      if (celebrateTimeoutRef.current !== null) {
        window.clearTimeout(celebrateTimeoutRef.current);
        celebrateTimeoutRef.current = null;
      }
      setIsCelebrating(false);
      setIsBigWin(false);
      milestoneMovieRef.current = nextMilestone;
      setMilestoneMovie(nextMilestone);
    }
  }, [
    bankBalance,
    bonusPending,
    isCountingToBank,
    isHatchActive,
    isSpinning,
    milestoneMovie,
    milestones.m10k,
    milestones.m20k,
  ]);

  const handleMilestoneMovieComplete = useCallback(() => {
    if (milestoneMovieRef.current === null) return;
    milestoneMovieRef.current = null;
    setMilestoneMovie(null);

    lastWinRef.current = MILESTONE_BONUS_COINS;
    setLastWin(MILESTONE_BONUS_COINS);
    startBankCountUp(MILESTONE_BONUS_COINS, false);

    casinoAudio.playCoinWin();
    setIsBigWin(true);
    setIsCelebrating(true);
    setLastWinBanner({
      amount: MILESTONE_BONUS_COINS,
      label: '500 GRATIS BUNCOINS NAAR DE BUNBANK!',
    });

    if (celebrateTimeoutRef.current !== null) {
      window.clearTimeout(celebrateTimeoutRef.current);
    }
    celebrateTimeoutRef.current = window.setTimeout(() => {
      setIsCelebrating(false);
      setLastWinBanner(null);
    }, 3000);
  }, [startBankCountUp]);

  const triggerSpecialWinCelebration = useCallback((amount: number) => {
    if (amount < 20) return;
    if (stopSpeechRef.current) {
      stopSpeechRef.current();
    }
    setShowSpecialWinBanner(true);
    setIsDogSpeaking(true);
    stopSpeechRef.current = speakDogWinPhrase(
      mutedRef.current,
      () => {
        setIsDogSpeaking(false);
        stopSpeechRef.current = null;
      },
      volumeRef.current,
    );
  }, []);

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
        lastWinRef.current = totalWin;
        const big = isJackpotHit || totalWin >= wager * 10;
        const triggersCoinBonus = Math.random() < 0.5;

        if (triggersCoinBonus) {
          // Activate alternating Kop/Munt buttons immediately while keeping reels 100% visible
          bonusActiveRef.current = true;
          setBonusPending(true);
          setGambleAmount(totalWin);
          gambleAmountRef.current = totalWin;
          setLastCoinOutcome(null);
          setCoinFlipPhase('choosing');
          coinPhaseRef.current = 'choosing';
          setIsBigWin(big);
          setIsCelebrating(true);
          setShowSpecialWinBanner(false);
          setLastWinBanner(null);
          if (big) {
            casinoAudio.playBigWin();
          } else {
            casinoAudio.playSmallWin();
          }
          casinoAudio.playGambleActivate();

          if (celebrateTimeoutRef.current !== null) {
            window.clearTimeout(celebrateTimeoutRef.current);
            celebrateTimeoutRef.current = null;
          }
        } else {
          // Normal win: visibly roll WINST down to 0 Bc while rolling DE BUNBANK up
          setGambleAmount(0);
          gambleAmountRef.current = 0;
          const triggersSpecialWin = totalWin >= 20;
          setShowSpecialWinBanner(triggersSpecialWin);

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
            triggerSpecialWinCelebration(totalWin);
          }

          startBankCountUp(totalWin, false);

          if (celebrateTimeoutRef.current !== null) {
            window.clearTimeout(celebrateTimeoutRef.current);
          }
          celebrateTimeoutRef.current = window.setTimeout(() => {
            setIsCelebrating(false);
            setLastWinBanner(null);
          }, big ? 3600 : 2100);
        }
      } else {
        setWinningLines([]);
        setLastWin(0);
        lastWinRef.current = 0;
        setIsCelebrating(false);
        setLastWinBanner(null);
        setShowSpecialWinBanner(false);
      }
    },
    [clearSpinTimers, startBankCountUp, triggerSpecialWinCelebration],
  );

  const handleWithdrawStep = useCallback((): boolean => {
    if (
      isSpinningRef.current ||
      isCountingRef.current ||
      isHatchActiveRef.current ||
      milestoneMovieRef.current !== null
    ) {
      return false;
    }
    const availableBank = Math.round(bankBalanceRef.current);
    if (availableBank <= 0) return false;

    const amount = Math.min(BANK_STEP_AMOUNT, availableBank);
    const nextBank = availableBank - amount;
    const nextBalance = Math.round(balanceRef.current) + amount;

    bankBalanceRef.current = nextBank;
    setBankBalance(nextBank);
    balanceRef.current = nextBalance;
    setBalance(nextBalance);

    casinoAudio.playBankTick('withdraw');
    return nextBank > 0;
  }, []);

  const triggerBalanceCashoutHatch = useCallback(
    (cashoutAmount: number) => {
      const safeTotal = Math.round(cashoutAmount);
      if (safeTotal <= 100) return;

      clearHatchTimers();
      if (autoTimeoutRef.current !== null) {
        window.clearTimeout(autoTimeoutRef.current);
        autoTimeoutRef.current = null;
      }
      if (celebrateTimeoutRef.current !== null) {
        window.clearTimeout(celebrateTimeoutRef.current);
        celebrateTimeoutRef.current = null;
      }
      if (stopSpeechRef.current) {
        stopSpeechRef.current();
        stopSpeechRef.current = null;
      }

      setIsAutoSpin(false);
      setIsDogSpeaking(false);
      setShowSpecialWinBanner(false);
      setLastWinBanner(null);
      setWinningLines([]);

      isHatchActiveRef.current = true;
      setHatchTotalCashout(safeTotal);
      setHatchStage('lowering');
      casinoAudio.playHatchSlide('down');

      // Once iron shutter lands at bottom (~350ms), spew Buncoins from the wide slot while Saldo ticks down
      const startSpewTimer = window.setTimeout(() => {
        setHatchStage('spewing');
        setIsCelebrating(true);
        setIsBigWin(true);

        const stepSize = Math.max(1, Math.ceil(safeTotal / 82));
        let remaining = safeTotal;
        let soundTick = 0;

        hatchRollIntervalRef.current = window.setInterval(() => {
          const delta = Math.min(stepSize, remaining);
          remaining -= delta;

          const nextBal = Math.max(0, Math.round(balanceRef.current) - delta);
          balanceRef.current = nextBal;
          setBalance(nextBal);

          if (soundTick % 2 === 0) {
            casinoAudio.playCoinSpit(soundTick / 2);
          }
          soundTick += 1;

          if (remaining <= 0) {
            if (hatchRollIntervalRef.current !== null) {
              window.clearInterval(hatchRollIntervalRef.current);
              hatchRollIntervalRef.current = null;
            }
            balanceRef.current = 0;
            setBalance(0);
          }
        }, 56);
      }, 350);

      // Keep spewing smoothly for ~4.85s so coins and Saldo countdown play out unhurriedly
      const stopSpewTimer = window.setTimeout(() => {
        if (hatchRollIntervalRef.current !== null) {
          window.clearInterval(hatchRollIntervalRef.current);
          hatchRollIntervalRef.current = null;
        }
        balanceRef.current = 0;
        setBalance(0);
        setHatchStage('raising');
        setIsCelebrating(false);
        setIsBigWin(false);
        casinoAudio.playHatchSlide('up');
      }, 5200);

      const closeTimer = window.setTimeout(() => {
        isHatchActiveRef.current = false;
        setHatchStage('closed');
      }, 5600);

      hatchTimersRef.current.push(startSpewTimer, stopSpewTimer, closeTimer);
    },
    [clearHatchTimers],
  );

  const handleTakeWin = useCallback(() => {
    if (
      isSpinningRef.current ||
      isCountingRef.current ||
      isHatchActiveRef.current ||
      milestoneMovieRef.current !== null
    ) {
      return;
    }
    const phase = coinPhaseRef.current;
    if (phase === 'flipping' || phase === 'lost') return;

    // Function 1: During active Kop of Munt bonus, cash accumulated win out to De BunBank
    if (phase === 'choosing' || phase === 'won') {
      const amount = gambleAmountRef.current;
      if (amount <= 0) return;

      clearCoinTimers();
      casinoAudio.playCollect();

      const safeAmount = Math.round(amount);

      // Ensure both WINST and GOKKEN start at the exact accumulated amount before rolling down to 0 Bc
      lastWinRef.current = safeAmount;
      setLastWin(safeAmount);
      gambleAmountRef.current = safeAmount;
      setGambleAmount(safeAmount);

      bonusActiveRef.current = false;
      coinPhaseRef.current = 'idle';
      setCoinFlipPhase('idle');
      setLastCoinOutcome(null);
      setBonusPending(false);

      const big = safeAmount >= activeBetRef.current * 10 || safeAmount >= 20;
      setIsBigWin(big);
      setIsCelebrating(true);
      setLastWinBanner({ amount: safeAmount, label: 'NAAR DE BUNBANK!' });

      if (safeAmount >= 20) {
        triggerSpecialWinCelebration(safeAmount);
      }

      startBankCountUp(safeAmount, true);

      if (celebrateTimeoutRef.current !== null) {
        window.clearTimeout(celebrateTimeoutRef.current);
      }
      celebrateTimeoutRef.current = window.setTimeout(() => {
        setIsCelebrating(false);
        setLastWinBanner(null);
      }, big ? 3200 : 1900);
      return;
    }

    // Function 2: Outside Kop of Munt, when play Saldo > 100 Bc, open the iron hatch & spew Buncoins
    if (!bonusActiveRef.current && balanceRef.current > 100) {
      triggerBalanceCashoutHatch(balanceRef.current);
    }
  }, [clearCoinTimers, startBankCountUp, triggerBalanceCashoutHatch, triggerSpecialWinCelebration]);

  const handlePickCoin = useCallback(
    (guess: CoinSide) => {
      const phase = coinPhaseRef.current;
      if (phase !== 'choosing' && phase !== 'won') return;
      if (gambleAmountRef.current <= 0) return;

      casinoAudio.playButtonClick();
      clearCoinTimers();

      const outcome: CoinSide = Math.random() < 0.5 ? 'kop' : 'munt';
      setCoinFlipPhase('flipping');
      coinPhaseRef.current = 'flipping';

      // Fast alternating lamp ticks while chasing between Kop and Munt
      const tickTimes = [70, 145, 225, 315, 415, 525, 650, 790];
      tickTimes.forEach((delay, idx) => {
        const tid = window.setTimeout(() => {
          casinoAudio.playCoinFlipTick(idx);
        }, delay);
        coinTimersRef.current.push(tid);
      });

      const resolveTimer = window.setTimeout(() => {
        setLastCoinOutcome(outcome);

        if (guess === outcome) {
          const doubled = Math.round(gambleAmountRef.current * 2);

          // Double both GOKKEN and WINST and keep Kop of Munt active so player can gamble again or click Neem winst
          gambleAmountRef.current = doubled;
          setGambleAmount(doubled);
          lastWinRef.current = doubled;
          setLastWin(doubled);
          bonusActiveRef.current = true;
          coinPhaseRef.current = 'won';
          setCoinFlipPhase('won');
          setBonusPending(true);

          const big = doubled >= activeBetRef.current * 10 || doubled >= 20;
          setIsBigWin(big);
          setIsCelebrating(true);
          setLastWinBanner({
            amount: doubled,
            label: `${outcome === 'kop' ? 'KOP' : 'MUNT'}! VERDUBBELD!`,
          });
          casinoAudio.playCoinWin();

          if (celebrateTimeoutRef.current !== null) {
            window.clearTimeout(celebrateTimeoutRef.current);
          }
          celebrateTimeoutRef.current = window.setTimeout(() => {
            setIsCelebrating(false);
            setLastWinBanner(null);
          }, big ? 2400 : 1600);
        } else {
          setGambleAmount(0);
          gambleAmountRef.current = 0;
          lastWinRef.current = 0;
          setLastWin(0);
          setCoinFlipPhase('lost');
          coinPhaseRef.current = 'lost';
          setLastWinBanner(null);
          casinoAudio.playCoinLose();

          const closeTimer = window.setTimeout(() => {
            if (celebrateTimeoutRef.current !== null) {
              window.clearTimeout(celebrateTimeoutRef.current);
              celebrateTimeoutRef.current = null;
            }
            bonusActiveRef.current = false;
            coinPhaseRef.current = 'idle';
            setCoinFlipPhase('idle');
            setLastCoinOutcome(null);
            setBonusPending(false);
            setWinningLines([]);
            setIsCelebrating(false);
            setIsBigWin(false);
            setLastWinBanner(null);
            setShowSpecialWinBanner(false);
          }, 1150);
          coinTimersRef.current.push(closeTimer);
        }
      }, 920);

      coinTimersRef.current.push(resolveTimer);
    },
    [clearCoinTimers, triggerSpecialWinCelebration],
  );

  const startSpin = useCallback(
    (viaLever = false) => {
      if (
        isSpinningRef.current ||
        infoOpen ||
        bonusActiveRef.current ||
        isCountingRef.current ||
        isHatchActiveRef.current ||
        milestoneMovieRef.current !== null
      ) {
        return;
      }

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

      const nextBalance = Math.max(0, Math.round(balanceRef.current) - wager);
      balanceRef.current = nextBalance;
      setBalance(nextBalance);
      lastWinRef.current = 0;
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

  // Automatic spin loop scheduler (paused while bonus, count-up, hatch, movie, or info modal is active)
  useEffect(() => {
    if (
      !isAutoSpin ||
      isSpinning ||
      infoOpen ||
      bonusPending ||
      isCountingToBank ||
      isHatchActive ||
      isMoviePlaying ||
      coinFlipPhase !== 'idle'
    ) {
      return;
    }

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
  }, [balance, bet, bonusPending, coinFlipPhase, infoOpen, isAutoSpin, isBigWin, isCelebrating, isCountingToBank, isHatchActive, isMoviePlaying, isSpinning, startSpin]);

  // Spacebar shortcut to spin or slam-stop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (infoOpen) {
        if (e.key === 'Escape') setInfoOpen(false);
        return;
      }
      if (bonusPending || isCountingToBank || isHatchActive || isMoviePlaying || coinFlipPhase !== 'idle') return;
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
  }, [bonusPending, coinFlipPhase, handleStop, infoOpen, isCountingToBank, isHatchActive, isMoviePlaying, startSpin]);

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

  const topUpTimeoutRef = useRef<number | null>(null);

  const handleTopUp = () => {
    if (topUpTimeoutRef.current !== null) {
      window.clearTimeout(topUpTimeoutRef.current);
      topUpTimeoutRef.current = null;
    }
    casinoAudio.playTopUp();
    setTopUpTrigger((prev) => prev + 1);
    topUpTimeoutRef.current = window.setTimeout(() => {
      topUpTimeoutRef.current = null;
      balanceRef.current = TOPUP_AMOUNT;
      setBalance(TOPUP_AMOUNT);
    }, 260);
  };

  const handleToggleMute = () => {
    if (muted || volume <= 0) {
      if (volume <= 0) setVolume(0.8);
      setMuted(false);
    } else {
      setMuted(true);
    }
  };

  const handleVolumeChange = (nextVal: number) => {
    const clamped = Math.max(0, Math.min(1, nextVal));
    setVolume(clamped);
    if (clamped <= 0) {
      setMuted(true);
    } else if (muted) {
      setMuted(false);
    }
  };

  const effectiveVolumePct = muted ? 0 : Math.round(volume * 100);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden flex flex-col items-center justify-center px-2 sm:px-5 pt-4 pb-2 sm:py-3">
      <TheaterBackground />
      <CelebrationCanvas active={isCelebrating} isBigWin={isBigWin} />

      {/* Left corner volume slider */}
      <div className="fixed top-2.5 left-3 sm:top-4 sm:left-5 z-30 flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-lg bg-[#182030]/85 border border-slate-400/40 text-slate-100 shadow-lg backdrop-blur-xs">
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted || volume <= 0 ? 'Geluid aanzetten' : 'Geluid dempen'}
          title={muted || volume <= 0 ? 'Geluid aan' : 'Geluid uit'}
          className="flex items-center justify-center text-amber-300 hover:text-amber-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
        >
          {muted || volume <= 0 ? (
            <VolumeX className="w-4 h-4 text-slate-400" />
          ) : volume < 0.5 ? (
            <Volume1 className="w-4 h-4 text-amber-300" />
          ) : (
            <Volume2 className="w-4 h-4 text-amber-300" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={effectiveVolumePct}
          onChange={(e) => handleVolumeChange(Number(e.target.value) / 100)}
          aria-label="Geluidsvolume"
          className="volume-slider w-16 sm:w-24 cursor-pointer"
          style={{
            background: `linear-gradient(to right, #facc48 0%, #facc48 ${effectiveVolumePct}%, #334155 ${effectiveVolumePct}%, #334155 100%)`,
          }}
        />
        <span className="hidden sm:inline-block w-8 text-right text-[11px] font-bold tabular-nums text-slate-200 select-none">
          {effectiveVolumePct}%
        </span>
      </div>

      {/* Top right utility controls (INFO & Audio Mute) */}
      <div className="fixed top-2.5 right-3 sm:top-4 sm:right-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            casinoAudio.playButtonClick();
            setInfoOpen(true);
          }}
          aria-label="Spelinformatie en uitbetalingstabel"
          className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#182030]/85 hover:bg-[#243045]/95 border border-slate-400/40 text-slate-100 text-xs font-bold tracking-wider shadow-lg backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Info className="w-4 h-4 text-amber-300" />
          <span>INFO</span>
        </button>
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted || volume <= 0 ? 'Geluid aanzetten' : 'Geluid dempen'}
          title={muted || volume <= 0 ? 'Geluid aan' : 'Geluid uit'}
          className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#182030]/85 hover:bg-[#243045]/95 border border-slate-400/40 text-slate-100 shadow-lg backdrop-blur-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {muted || volume <= 0 ? (
            <VolumeX className="w-4 h-4 text-slate-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-amber-300" />
          )}
        </button>
      </div>

      {/* Centered Slot Machine Assembly */}
      <main className="relative z-10 flex flex-col items-center w-full max-w-[1100px] xl:max-w-[1160px] md:pr-10">
        <MarqueeHeader
          bankBalance={bankBalance}
          canWithdraw={bankBalance > 0}
          isSpinning={isSpinning}
          isCountingToBank={isCountingToBank}
          isHatchActive={isHatchActive}
          isMoviePlaying={isMoviePlaying}
          isCelebrating={isCelebrating}
          showSpecialWin={showSpecialWinBanner}
          isDogSpeaking={isDogSpeaking}
          onWithdrawStep={handleWithdrawStep}
        />

        <div className="relative flex items-center justify-center w-full">
          <div className="w-full max-w-[1020px] xl:max-w-[1070px]">
            <ReelGrid
              reels={reels}
              winningLines={winningLines}
              isCelebrating={isCelebrating}
              isSpinning={isSpinning}
              lastWinBanner={lastWinBanner}
              hatchStage={hatchStage}
              hatchTotalCashout={hatchTotalCashout}
              hatchRemainingBalance={balance}
              milestoneMovie={milestoneMovie}
              muted={muted}
              volume={volume}
              onMilestoneMovieComplete={handleMilestoneMovieComplete}
            />
            <ControlDeck
              balance={balance}
              bet={bet}
              lastWin={lastWin}
              gambleAmount={gambleAmount}
              coinFlipPhase={coinFlipPhase}
              lastCoinOutcome={lastCoinOutcome}
              isSpinning={isSpinning}
              isBonusPending={bonusPending}
              isCountingToBank={isCountingToBank}
              isHatchActive={isHatchActive}
              isMoviePlaying={isMoviePlaying}
              isAutoSpin={isAutoSpin}
              topUpTrigger={topUpTrigger}
              canDecreaseBet={betIndex > 0 && !bonusPending && !isCountingToBank && !isHatchActive && !isMoviePlaying}
              canIncreaseBet={betIndex < BET_STEPS.length - 1 && !bonusPending && !isCountingToBank && !isHatchActive && !isMoviePlaying}
              onSpin={() => startSpin(false)}
              onStop={handleStop}
              onDecreaseBet={handleDecreaseBet}
              onIncreaseBet={handleIncreaseBet}
              onMaxBet={handleMaxBet}
              onToggleAuto={handleToggleAuto}
              onTopUp={handleTopUp}
              onPickCoin={handlePickCoin}
              onTakeWin={handleTakeWin}
            />
          </div>

          <PullLever
            pulled={leverPulled}
            disabled={isSpinning || bonusPending || isCountingToBank || isHatchActive || isMoviePlaying}
            onPull={() => startSpin(true)}
          />
        </div>

        {/* Quiet Dutch entertainment notice */}
        <p className="mt-1.5 sm:mt-2 text-center text-[11px] sm:text-xs text-slate-300/65 tracking-wide whitespace-nowrap">
          Gratis virtueel spel • Alleen voor vermaak • Geen echt geld of prijzen
        </p>
      </main>

      <InfoModal
        open={infoOpen}
        currentBet={bet}
        onClose={() => setInfoOpen(false)}
      />
      <HuntersCounter />
    </div>
  );
}
