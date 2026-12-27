import React, { useCallback, useEffect, useRef } from 'react';

export type BankMilestone = 10000 | 20000;

interface MilestoneMovieOverlayProps {
  milestone: BankMilestone | null;
  muted: boolean;
  volume: number;
  onComplete: () => void;
}

const MILESTONE_VIDEO_SRC = '/assets/aistudio/De_Bun_Mov02i_6b239df0.mp4';

export const MilestoneMovieOverlay: React.FC<MilestoneMovieOverlayProps> = ({
  milestone,
  muted,
  volume,
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || milestone === null) return;
    const clampedVol = Math.max(0, Math.min(1, volume));
    video.muted = muted || clampedVol <= 0;
    video.volume = clampedVol;
  }, [milestone, muted, volume]);

  useEffect(() => {
    if (milestone === null) return;
    completedRef.current = false;

    const video = videoRef.current;
    if (video) {
      const clampedVol = Math.max(0, Math.min(1, volume));
      video.currentTime = 0;
      video.muted = muted || clampedVol <= 0;
      video.volume = clampedVol;
      video.play().catch(() => {
        // Fallback to muted playback if browser blocks unmuted autoplay
        if (!videoRef.current) return;
        videoRef.current.muted = true;
        void videoRef.current.play().catch(() => {
          finishOnce();
        });
      });
    }

    // Safety timeout in case media playback stalls unexpectedly
    const safetyTimer = window.setTimeout(() => {
      finishOnce();
    }, 45_000);

    return () => {
      window.clearTimeout(safetyTimer);
    };
  }, [finishOnce, milestone]);

  if (milestone === null) return null;

  return (
    <div
      role="dialog"
      aria-label={`Mijlpaal behaald: ${milestone.toLocaleString('nl-NL')} Buncoin in De BunBank`}
      className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#090514]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(250, 204, 72, 0.16) 0%, rgba(16, 8, 38, 0.94) 72%, #05020c 100%)',
        }}
      />
      <video
        ref={videoRef}
        src={MILESTONE_VIDEO_SRC}
        playsInline
        preload="auto"
        onEnded={finishOnce}
        onError={finishOnce}
        className="relative z-10 w-full h-full object-contain"
      />
    </div>
  );
};
