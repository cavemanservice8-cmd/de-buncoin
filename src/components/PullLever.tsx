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
      style={{ width: 58, height: 220 }}
    >
      {/* Metallic base mount bolted to side of cabinet */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-28 rounded-r-xl border-y border-r border-amber-200/50 shadow-[4px_0_12px_rgba(0,0,0,0.7)]"
        style={{
          background:
            'linear-gradient(180deg, #e5e7eb 0%, #9ca3af 30%, #4b5563 65%, #d1d5db 100%)',
        }}
      >
        <span className="absolute top-3 left-1.5 w-2 h-2 rounded-full bg-zinc-700 shadow-inner" />
        <span className="absolute bottom-3 left-1.5 w-2 h-2 rounded-full bg-zinc-700 shadow-inner" />
      </div>

      {/* Pivot dome */}
      <div
        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-16 rounded-r-full border border-zinc-300/60 shadow-lg"
        style={{
          background:
            'linear-gradient(180deg, #f3f4f6 0%, #6b7280 55%, #1f2937 100%)',
        }}
      />

      {/* Pivoting chrome shaft + glossy red knob */}
      <div
        className="absolute left-5 top-1/2 w-2.5 h-36 -mt-36 origin-bottom transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: pulled
            ? 'rotate(142deg) translateY(6px)'
            : 'rotate(14deg)',
        }}
      >
        {/* Chrome rod */}
        <div
          className="w-full h-full rounded-t-full shadow-[2px_0_8px_rgba(0,0,0,0.65)]"
          style={{
            background:
              'linear-gradient(90deg, #6b7280 0%, #f9fafb 38%, #9ca3af 70%, #374151 100%)',
          }}
        />
        {/* Glossy crimson knob */}
        <div
          className="absolute -top-8 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full shadow-[0_6px_14px_rgba(0,0,0,0.75)] transition-transform duration-150 group-hover:scale-105"
          style={{
            background:
              'radial-gradient(circle at 34% 28%, #ffb4b4 0%, #ef4444 30%, #991b1b 72%, #450a0a 100%)',
          }}
        >
          <span className="absolute top-1.5 left-2 w-3 h-2 rounded-full bg-white/75 -rotate-[25deg]" />
        </div>
      </div>
    </button>
  );
};
