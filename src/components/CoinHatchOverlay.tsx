import React, { useEffect, useRef, useState } from 'react';
import { formatPoints } from '../utils/format';

export type HatchStage = 'closed' | 'lowering' | 'spewing' | 'raising';

interface CoinHatchOverlayProps {
  stage: HatchStage;
  totalCashout: number;
  remainingBalance: number;
}

interface FlyingCoin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSize: number;
  scale: number;
  rot: number;
  rotSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  bounced: boolean;
  kind: 'kop' | 'munt';
}

const COIN_KOP_SRC = '/assets/symbols/coin_kop.png';
const COIN_MUNT_SRC = '/assets/symbols/coin_munt.png';

export const CoinHatchOverlay: React.FC<CoinHatchOverlayProps> = ({
  stage,
  totalCashout,
  remainingBalance,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HatchStage>(stage);
  const coinsRef = useRef<FlyingCoin[]>([]);
  const imgsRef = useRef<{ kop: HTMLImageElement | null; munt: HTMLImageElement | null }>({
    kop: null,
    munt: null,
  });
  const [slidDown, setSlidDown] = useState(false);

  useEffect(() => {
    stageRef.current = stage;
    if (stage === 'closed') {
      coinsRef.current = [];
      setSlidDown(false);
      return;
    }
    if (stage === 'raising') {
      setSlidDown(false);
      return;
    }
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setSlidDown(true);
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [stage]);

  // Preload both uploaded Buncoin transparent sprites once
  useEffect(() => {
    const kopImg = new Image();
    kopImg.src = COIN_KOP_SRC;
    const muntImg = new Image();
    muntImg.src = COIN_MUNT_SRC;
    imgsRef.current = { kop: kopImg, munt: muntImg };
  }, []);

  // Animate flying Buncoin coins bursting out of the wide horizontal slot
  useEffect(() => {
    if (stage === 'closed') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let spawnAccumulator = 0;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: rect.width, h: rect.height };
    };

    const spawnCoin = (w: number, h: number) => {
      // Derive exact slot mouth position inside the reel viewport
      let slotLeft = w * 0.24;
      let slotWidth = w * 0.52;
      let slotY = h * 0.44;

      if (slotRef.current) {
        const cRect = canvas.getBoundingClientRect();
        const sRect = slotRef.current.getBoundingClientRect();
        if (sRect.width > 0 && cRect.width > 0) {
          slotLeft = sRect.left - cRect.left + 12;
          slotWidth = Math.max(40, sRect.width - 24);
          slotY = sRect.top - cRect.top + sRect.height * 0.55;
        }
      }

      const spreadFactor = Math.random() - 0.5;
      coinsRef.current.push({
        x: slotLeft + Math.random() * slotWidth,
        y: slotY,
        vx: spreadFactor * 185 + (Math.random() - 0.5) * 55,
        vy: -80 - Math.random() * 85,
        baseSize: Math.max(26, Math.min(44, w * 0.058)),
        scale: 0.56,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4.8,
        flipPhase: Math.random() * Math.PI,
        flipSpeed: 4.5 + Math.random() * 5,
        bounced: false,
        kind: Math.random() < 0.5 ? 'kop' : 'munt',
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;

      const { w, h } = syncSize();
      ctx.clearRect(0, 0, w, h);

      if (stageRef.current === 'spewing') {
        spawnAccumulator += dt;
        // Pour ~21 coins per second at an unhurried, visible pace
        while (spawnAccumulator >= 0.048) {
          spawnAccumulator -= 0.048;
          spawnCoin(w, h);
        }
      }

      const { kop, munt } = imgsRef.current;
      const alive: FlyingCoin[] = [];

      for (const coin of coinsRef.current) {
        coin.vy += 380 * dt;
        coin.x += coin.vx * dt;
        coin.y += coin.vy * dt;
        coin.rot += coin.rotSpeed * dt;
        coin.flipPhase += coin.flipSpeed * dt;
        coin.scale = Math.min(1.08, coin.scale + dt * 0.9);

        const drawSize = coin.baseSize * coin.scale;
        if (!coin.bounced && coin.y >= h - drawSize * 0.35 && coin.vy > 0) {
          coin.bounced = true;
          if (Math.random() < 0.45) {
            coin.y = h - drawSize * 0.35;
            coin.vy = -coin.vy * 0.34;
            coin.vx *= 0.85;
          }
        }

        if (coin.y > h + drawSize) {
          continue;
        }
        alive.push(coin);

        const sprite = coin.kind === 'kop' ? kop : munt;
        if (sprite && sprite.complete && sprite.naturalWidth > 0) {
          const tumbleX = 0.32 + 0.68 * Math.abs(Math.cos(coin.flipPhase));
          ctx.save();
          ctx.translate(coin.x, coin.y);
          ctx.rotate(coin.rot);
          ctx.scale(tumbleX, 1);
          ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 4;
          ctx.drawImage(
            sprite,
            -drawSize / 2,
            -drawSize / 2,
            drawSize,
            drawSize,
          );
          ctx.restore();
        }
      }

      coinsRef.current = alive;

      if (stageRef.current !== 'closed' || alive.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stage]);

  if (stage === 'closed') return null;

  const isSpewing = stage === 'spewing';

  return (
    <div
      aria-live="polite"
      aria-label={`Uitbetaling via muntluik: ${formatPoints(totalCashout, true)}`}
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
    >
      {/* Heavy brushed-steel / iron hatch door that slides down inside ONLY the reel viewport */}
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          slidDown ? 'translate-y-0' : '-translate-y-full'
        }`}
        style={{
          background:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 6px), linear-gradient(180deg, #4b5563 0%, #334155 18%, #1e293b 52%, #111827 88%, #090d16 100%)',
          boxShadow:
            'inset 0 4px 12px rgba(255,255,255,0.22), inset 0 -10px 24px rgba(0,0,0,0.85)',
        }}
      >
        {/* Top & bottom steel structural beams */}
        <div className="absolute inset-x-0 top-0 h-2.5 sm:h-3 bg-gradient-to-b from-slate-300/45 to-slate-700/80 border-b border-slate-900/90" />
        <div className="absolute inset-x-0 bottom-0 h-3 sm:h-4 bg-gradient-to-b from-slate-500/70 via-slate-700 to-slate-900 border-t border-slate-300/35" />

        {/* Corner steel rivets */}
        <span className="absolute top-3.5 left-3 w-2.5 h-2.5 rounded-full bg-slate-400/75 border border-slate-900 shadow-inner" />
        <span className="absolute top-3.5 right-3 w-2.5 h-2.5 rounded-full bg-slate-400/75 border border-slate-900 shadow-inner" />
        <span className="absolute bottom-4.5 left-3 w-2.5 h-2.5 rounded-full bg-slate-400/75 border border-slate-900 shadow-inner" />
        <span className="absolute bottom-4.5 right-3 w-2.5 h-2.5 rounded-full bg-slate-400/75 border border-slate-900 shadow-inner" />

        {/* Payout plate above the slot */}
        <div className="mb-2 sm:mb-3 px-4 py-1 sm:py-1.5 rounded-lg bg-[#0b101a]/90 border border-amber-400/65 shadow-[0_4px_14px_rgba(0,0,0,0.75)] flex items-center gap-2 sm:gap-3">
          <span className="text-[10px] sm:text-xs font-extrabold tracking-[0.14em] uppercase text-slate-300">
            UITBETALING
          </span>
          <span className="led-digits-win text-xs sm:text-base font-bold tabular-nums">
            {remainingBalance > 0
              ? formatPoints(remainingBalance, true)
              : `${formatPoints(totalCashout, true)} ✓`}
          </span>
        </div>

        {/* Wide horizontal coin chute / slot ("een brede gleuf") */}
        <div
          ref={slotRef}
          className="relative w-[68%] sm:w-[58%] max-w-[460px] h-8 sm:h-11 rounded-lg p-[4px] sm:p-[5px] border border-slate-300/45 shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
          style={{
            background:
              'linear-gradient(180deg, #64748b 0%, #334155 45%, #1e293b 100%)',
          }}
        >
          {/* Recessed pitch-dark wide coin opening */}
          <div
            className="relative w-full h-full rounded-sm overflow-hidden border border-black"
            style={{
              background: isSpewing
                ? 'radial-gradient(ellipse at 50% 60%, rgba(251, 191, 36, 0.35) 0%, #090704 55%, #020305 100%)'
                : 'linear-gradient(180deg, #020305 0%, #0a0d14 100%)',
              boxShadow: 'inset 0 5px 12px rgba(0,0,0,0.98)',
            }}
          />
          {/* Beveled steel bottom chute lip */}
          <div className="pointer-events-none absolute inset-x-1 bottom-[2px] h-[3px] rounded-full bg-gradient-to-r from-slate-400/50 via-slate-100/80 to-slate-400/50" />
        </div>
      </div>

      {/* Live canvas layer spewing spinning Buncoin sprites out of the slot */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />
    </div>
  );
};
