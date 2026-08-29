import { useEffect, useState, useRef } from 'react';

interface MockTestTimerProps {
  /** Total time limit in seconds. */
  totalSeconds: number;
  /** Called with elapsed seconds whenever the timer ticks. */
  onTick: (elapsedSeconds: number) => void;
  /** Called when time is up. */
  onTimeUp: () => void;
  /** Whether the timer should be running. */
  active: boolean;
}

export default function MockTestTimer({
  totalSeconds,
  onTick,
  onTimeUp,
  active,
}: MockTestTimerProps) {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const onTimeUpCalledRef = useRef(false);

  // Start/stop the interval based on `active`
  useEffect(() => {
    if (!active) {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // If we haven't recorded a start time, do it now (supports resume)
    if (startedAtRef.current === null) {
      startedAtRef.current = Date.now() - elapsed * 1000;
    }

    intervalRef.current = window.setInterval(() => {
      const now = Date.now();
      const newElapsed = Math.floor((now - (startedAtRef.current ?? now)) / 1000);
      if (newElapsed >= totalSeconds) {
        setElapsed(totalSeconds);
        onTick(totalSeconds);
        if (!onTimeUpCalledRef.current) {
          onTimeUpCalledRef.current = true;
          onTimeUp();
        }
        if (intervalRef.current !== null) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      } else {
        setElapsed(newElapsed);
        onTick(newElapsed);
      }
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const remaining = Math.max(0, totalSeconds - elapsed);
  const pct = Math.round((remaining / totalSeconds) * 100);

  // Warning state: < 5 minutes
  const isWarning = remaining <= 300 && remaining > 60;
  const isCritical = remaining <= 60;

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium transition-colors ${
        isCritical
          ? 'border-rose-300 bg-rose-50 text-rose-700'
          : isWarning
            ? 'border-amber-300 bg-amber-50 text-amber-700'
            : 'border-slate-200 bg-white text-slate-700'
      }`}
    >
      {/* Clock icon */}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5 shrink-0">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>

      <span className="font-mono font-bold">
        {fmt(remaining)}
      </span>

      <span className="hidden text-slate-500 sm:inline">
        remaining
      </span>

      {/* Progress bar */}
      <div className="ml-auto h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            isCritical
              ? 'bg-rose-500'
              : isWarning
                ? 'bg-amber-500'
                : 'bg-blue-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {isCritical && (
        <span className="ml-1 hidden text-xs font-bold text-rose-600 sm:inline">
          HURRY!
        </span>
      )}
    </div>
  );
}
