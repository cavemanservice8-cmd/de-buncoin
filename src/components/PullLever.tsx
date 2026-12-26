import React from 'react';

interface PullLeverProps {
  pulled: boolean;
  disabled: boolean;
  onPull: () => void;
}

export const PullLever: React.FC<PullLeverProps> = ({ pulled, disabled, onPull }) => {
  return (
    <button
      type="button"
      onClick={onPull}
      disabled={disabled}
      title="Trek aan de hendel om te draaien"
      aria-label="Trek aan de hendel om te draaien"
      className="hidden md:flex group relative flex-col items-center justify-center -ml-1 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-r-2xl disabled:cursor-default"
      style={{ width: 64, height: 220 }}
    >
      {/* Sleek dark metallic mount bolted to right side of cabinet */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-24 rounded-r-xl border-y border-r border-slate-400/45 shadow-[4px_0_14px_rgba(0,0,0,0.8)]"
        style={{
          background:
            'linear-gradient(180deg, #475569 0%, #1e293b 40%, #0f172a 100%)',
        }}
      >
        <span className="absolute top-2.5 left-1.5 w-1.5 h-1.5 rounded-full bg-slate-400/60" />
        <span className="absolute bottom-2.5 left-1.5 w-1.5 h-1.5 rounded-full bg-slate-400/60" />
      </div>

      {/* Pivot dome with warm amber edge rim */}
      <div
        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-14 rounded-r-full border border-amber-400/65 shadow-[0_0_12px_rgba(245,158,11,0.28)]"
        style={{
          background:
            'linear-gradient(180deg, #475569 0%, #1e293b 55%, #0f172a 100%)',
        }}
      />

      {/* Pivoting silver-steel rod + sleek black & silver cylindrical grip with amber glow stripe */}
      <div
        className="absolute left-5 top-1/2 w-2.5 h-32 -mt-32 origin-bottom transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: pulled
            ? 'rotate(142deg) translateY(6px)'
            : 'rotate(16deg)',
        }}
      >
        {/* Brushed silver steel rod */}
        <div
          className="w-full h-full rounded-t-full shadow-[2px_0_8px_rgba(0,0,0,0.7)]"
          style={{
            background:
              'linear-gradient(90deg, #475569 0%, #e2e8f0 38%, #94a3b8 72%, #1e293b 100%)',
          }}
        />
        {/* Modern silver-and-black cylindrical handle with warm amber accent strip */}
        <div
          className="absolute -top-12 left-1/2 -translate-x-1/2 w-5 h-14 rounded-md border border-slate-300/60 shadow-[0_6px_14px_rgba(0,0,0,0.8)] transition-transform duration-150 group-hover:scale-105 overflow-hidden"
          style={{
            background:
              'linear-gradient(90deg, #1e293b 0%, #64748b 28%, #0f172a 68%, #334155 100%)',
          }}
        >
          {/* Top silver cap */}
          <span
            className="block w-full h-2.5 border-b border-amber-400/75"
            style={{
              background: 'linear-gradient(90deg, #94a3b8 0%, #f8fafc 45%, #475569 100%)',
            }}
          />
          {/* Glowing amber vertical stripe */}
          <span className="absolute left-1 top-3.5 bottom-2 w-[2px] rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
        </div>
      </div>
    </button>
  );
};
