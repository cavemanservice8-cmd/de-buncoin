import React, { useEffect, useRef } from 'react';

interface CelebrationCanvasProps {
  active: boolean;
  isBigWin: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  kind: 'coin' | 'spark';
  life: number;
  maxLife: number;
}

export const CelebrationCanvas: React.FC<CelebrationCanvasProps> = ({
  active,
  isBigWin,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      window.removeEventListener('resize', resize);
      return;
    }

    const particles: Particle[] = [];
    const total = isBigWin ? 95 : 42;
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.45;
    const colors = ['#ffe875', '#fbbf24', '#f59e0b', '#fff7cc', '#ff6b6b', '#38bdf8'];

    for (let i = 0; i < total; i++) {
      const angle = -Math.PI + Math.random() * Math.PI;
      const speed = (isBigWin ? 6 : 4) + Math.random() * (isBigWin ? 10 : 6);
      const isCoin = i % 3 !== 0;
      particles.push({
        x: cx + (Math.random() - 0.5) * 260,
        y: cy + (Math.random() - 0.5) * 90,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.85,
        vy: -5 - Math.random() * (isBigWin ? 11 : 7),
        size: isCoin ? 7 + Math.random() * 6 : 5 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        color: isCoin ? '#fbbf24' : colors[i % colors.length],
        kind: isCoin ? 'coin' : 'spark',
        life: 0,
        maxLife: (isBigWin ? 95 : 65) + Math.random() * 45,
      });
    }

    let frameId = 0;

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;

      for (const p of particles) {
        p.life++;
        if (p.life >= p.maxLife) continue;
        alive++;

        p.vy += 0.34;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === 'coin') {
          const squash = Math.abs(Math.cos(p.rotation * 1.8));
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * Math.max(0.28, squash), 0, 0, Math.PI * 2);
          ctx.fillStyle = '#fbbf24';
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = '#92400e';
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.65 * Math.max(0.28, squash), 0, 0, Math.PI * 2);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          for (let s = 0; s < 4; s++) {
            const a = (s * Math.PI) / 2;
            ctx.lineTo(Math.cos(a) * p.size, Math.sin(a) * p.size);
            ctx.lineTo(
              Math.cos(a + Math.PI / 4) * (p.size * 0.35),
              Math.sin(a + Math.PI / 4) * (p.size * 0.35),
            );
          }
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      if (alive > 0) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [active, isBigWin]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40"
      aria-hidden="true"
    />
  );
};
