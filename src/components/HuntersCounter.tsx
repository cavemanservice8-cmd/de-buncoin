import React, { useEffect, useState } from 'react';
import { Users } from 'lucide-react';

const VISITOR_STORAGE_KEY = 'buncoin_hunter_visitor_id_v1';
const SESSION_STORAGE_KEY = 'buncoin_hunter_session_id_v1';
const HEARTBEAT_INTERVAL_MS = 15_000;

interface HunterCounts {
  totalHunters: number;
  activeHunters: number;
}

function createRandomId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const created = createRandomId('bhv');
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return createRandomId('bhv');
  }
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const created = createRandomId('bhs');
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return createRandomId('bhs');
  }
}

export const HuntersCounter: React.FC = () => {
  const [counts, setCounts] = useState<HunterCounts | null>(null);

  useEffect(() => {
    let mounted = true;
    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId();

    const registerVisit = async () => {
      try {
        const res = await fetch('/api/hunters/visit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, sessionId }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as HunterCounts;
        if (mounted && typeof data.totalHunters === 'number' && typeof data.activeHunters === 'number') {
          setCounts(data);
        }
      } catch {
        // Ignore transient network errors
      }
    };

    const sendHeartbeat = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const res = await fetch('/api/hunters/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, sessionId }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as HunterCounts;
        if (mounted && typeof data.totalHunters === 'number' && typeof data.activeHunters === 'number') {
          setCounts(data);
        }
      } catch {
        // Ignore transient network errors
      }
    };

    const handleLeave = () => {
      try {
        const payload = JSON.stringify({ sessionId });
        if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
          navigator.sendBeacon('/api/hunters/leave', payload);
        }
      } catch {
        // Ignore beacon errors
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void sendHeartbeat();
      }
    };

    void registerVisit();
    const intervalId = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handleLeave);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handleLeave);
    };
  }, []);

  const totalLabel = counts ? counts.totalHunters.toLocaleString('nl-NL') : '—';
  const activeLabel = counts ? counts.activeHunters.toLocaleString('nl-NL') : '—';

  return (
    <aside
      aria-label="Buncoin Hunters bezoekers- en spelersteller"
      className="fixed bottom-2.5 right-3 sm:bottom-4 sm:right-5 z-30 flex items-center gap-2.5 rounded-xl bg-[#182030]/90 border border-amber-400/45 px-3 py-1.5 sm:px-3.5 sm:py-2 text-slate-100 shadow-[0_10px_28px_rgba(0,0,0,0.8)] backdrop-blur-xs"
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <Users className="w-4 h-4 text-amber-300" aria-hidden="true" />
        <span className="text-[11px] sm:text-xs font-extrabold tracking-[0.06em] uppercase text-amber-200 whitespace-nowrap">
          Buncoin Hunters
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <div
          className="led-screen rounded-md px-2 py-0.5 sm:py-1 border border-slate-600/65 flex items-center gap-1.5"
          title="Totaal aantal bezoekers"
        >
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-300">
            Bezoekers
          </span>
          <span className="led-digits text-xs sm:text-[13px] font-bold tabular-nums leading-none">
            {totalLabel}
          </span>
        </div>

        <div
          className="led-screen rounded-md px-2 py-0.5 sm:py-1 border border-slate-600/65 flex items-center gap-1.5"
          title="Spelers nu actief"
        >
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-300">
            Spelers
          </span>
          <span className="led-digits led-digits-win text-xs sm:text-[13px] font-bold tabular-nums leading-none">
            {activeLabel}
          </span>
        </div>
      </div>
    </aside>
  );
};
