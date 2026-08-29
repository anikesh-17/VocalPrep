import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Headphones,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface ListeningPlayerProps {
  /** Relative audio source path from the public root, e.g. `/audio/listening/l1.mp3`.
   *  Set to an empty string for AI-generated content where `scriptText` is provided
   *  instead (TTS mode). */
  audioSrc: string;
  /** Estimated duration in seconds — used as a fallback label when audio metadata
   *  is unavailable and TTS is not active. */
  durationHintSeconds: number;
  /** Unique key that changes when the question changes; triggers player reset. */
  questionKey: string;
  /** For AI-generated content: the transcript that will be read aloud via the
   *  browser's Web Speech API (speechSynthesis). When this is provided and
   *  `audioSrc` is empty, the player enters TTS mode. */
  scriptText?: string;
  /** Scene/label shown in the player header. Defaults to "Audio Clip". */
  label?: string;
}

type PlayerMode = 'audio' | 'tts' | 'fallback';

interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  mode: PlayerMode;
  error: string | null;
}

const TTS_ESTIMATED_WPM = 150; // words per minute — normal spoken pace

export default function ListeningPlayer({
  audioSrc,
  durationHintSeconds,
  questionKey,
  scriptText,
  label = 'Audio Clip',
}: ListeningPlayerProps) {
  // ── HTML audio (for real audio files) ───────────────────────────────────
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // ── Web Audio API (for the chime fallback tone) ────────────────────────
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fallbackActiveRef = useRef(false);

  // ── Speech Synthesis (for AI-generated TTS) ─────────────────────────────
  const ttsUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const ttsStartTimeRef = useRef<number>(0);
  const ttsEstimatedDurationRef = useRef(durationHintSeconds);
  const rafRef = useRef<number | null>(null);

  // ── Shared state ────────────────────────────────────────────────────────
  const [state, setState] = useState<PlaybackState>(() => ({
    isPlaying: false,
    currentTime: 0,
    duration: durationHintSeconds,
    mode: 'fallback',
    error: null,
  }));
  const [isMuted, setIsMuted] = useState(false);

  // ── Determine player mode on mount/key change ────────────────────────────
  useEffect(() => {
    if (audioSrc && audioSrc.trim().length > 0) {
      setState((s) => ({ ...s, mode: 'audio', error: null, isPlaying: false, currentTime: 0 }));
    } else if (scriptText && scriptText.trim().length > 0) {
      const words = scriptText.trim().split(/\s+/).length;
      const estimated = Math.max(5, Math.round((words / TTS_ESTIMATED_WPM) * 60));
      ttsEstimatedDurationRef.current = estimated;
      setState((s) => ({ ...s, mode: 'tts', error: null, isPlaying: false, currentTime: 0, duration: estimated }));
    } else {
      setState((s) => ({ ...s, mode: 'fallback', error: null, isPlaying: false, currentTime: 0 }));
    }
  }, [questionKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── TTS helpers ──────────────────────────────────────────────────────────
  const stopTTS = useCallback(() => {
    if (ttsUtteranceRef.current) {
      speechSynthesis.cancel();
      ttsUtteranceRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    ttsStartTimeRef.current = 0;
  }, []);

  const startTTS = useCallback(() => {
    if (!scriptText) return;
    stopTTS();

    const utterance = new SpeechSynthesisUtterance(scriptText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    // Try to pick a natural-sounding English voice.
    const voices = speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.lang.startsWith('en') && !v.name.includes('Zira') && !v.name.includes('David')
    ) ?? voices.find((v) => v.lang.startsWith('en')) ?? null;
    if (preferred) utterance.voice = preferred;

    ttsUtteranceRef.current = utterance;
    ttsStartTimeRef.current = performance.now();

    // Animate progress bar
    const tick = () => {
      const elapsed = (performance.now() - ttsStartTimeRef.current) / 1000;
      setState((s) => {
        if (elapsed >= ttsEstimatedDurationRef.current) {
          cancelAnimationFrame(rafRef.current!);
          return { ...s, currentTime: ttsEstimatedDurationRef.current, isPlaying: false };
        }
        rafRef.current = requestAnimationFrame(tick);
        return { ...s, currentTime: elapsed };
      });
    };
    rafRef.current = requestAnimationFrame(tick);

    utterance.onend = () => {
      cancelAnimationFrame(rafRef.current!);
      rafRef.current = null;
      ttsStartTimeRef.current = 0;
      setState((s) => ({ ...s, isPlaying: false, currentTime: ttsEstimatedDurationRef.current }));
    };

    utterance.onerror = () => {
      cancelAnimationFrame(rafRef.current!);
      rafRef.current = null;
      ttsStartTimeRef.current = 0;
      setState((s) => ({ ...s, isPlaying: false, error: 'Speech synthesis failed. Try using headphones.' }));
    };

    speechSynthesis.speak(utterance);
  }, [scriptText, stopTTS]);

  // ── Fallback tone helpers ────────────────────────────────────────────────
  const startFallback = useCallback(() => {
    try {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.35);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + i * 0.35 + 0.05);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.35 + 0.6);
        osc.start(ctx.currentTime + i * 0.35);
        osc.stop(ctx.currentTime + i * 0.35 + 0.7);
      });
      fallbackActiveRef.current = true;
    } catch {
      setState((s) => ({ ...s, error: 'Audio not available.' }));
    }
  }, []);

  const stopFallback = useCallback(() => {
    if (fallbackActiveRef.current) {
      fallbackActiveRef.current = false;
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    }
  }, []);

  // ── Audio element helpers ────────────────────────────────────────────────
  const buildAudio = useCallback((): HTMLAudioElement => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.addEventListener('loadedmetadata', () => {
      setState((s) => ({ ...s, duration: audio.duration, error: null }));
    });
    audio.addEventListener('error', () => {
      setState((s) => ({ ...s, error: 'Audio file not available.' }));
    });
    audio.addEventListener('ended', () => {
      setState((s) => ({ ...s, isPlaying: false, currentTime: s.duration }));
    });
    return audio;
  }, []);

  // ── Main toggle play/pause ───────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    if (state.isPlaying) {
      // Pause
      if (state.mode === 'audio' && audioRef.current) {
        audioRef.current.pause();
      } else if (state.mode === 'tts') {
        speechSynthesis.pause();
      } else if (state.mode === 'fallback') {
        stopFallback();
      }
      setState((s) => ({ ...s, isPlaying: false }));
    } else {
      // Play
      if (state.mode === 'audio') {
        if (!audioRef.current) {
          audioRef.current = buildAudio();
          audioRef.current.src = audioSrc;
        }
        audioRef.current.currentTime = state.currentTime;
        audioRef.current.play().catch(() => {
          setState((s) => ({ ...s, error: 'Could not play audio.' }));
        });
      } else if (state.mode === 'tts') {
        const status = speechSynthesis.speaking
          ? speechSynthesis.paused
            ? 'resume'
            : 'start'
          : 'start';
        if (status === 'resume' || speechSynthesis.paused) {
          speechSynthesis.resume();
        } else {
          startTTS();
        }
      } else {
        startFallback();
      }
      setState((s) => ({ ...s, isPlaying: true }));
    }
  }, [state, audioSrc, buildAudio, startTTS, startFallback, stopFallback]);

  // ── Seek ────────────────────────────────────────────────────────────────
  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const t = parseFloat(e.target.value);
      if (state.mode === 'audio' && audioRef.current) {
        audioRef.current.currentTime = t;
      }
      setState((s) => ({ ...s, currentTime: t }));
    },
    [state.mode]
  );

  // ── Reset on question change ─────────────────────────────────────────────
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = '';
    }
    stopTTS();
    stopFallback();
    setState((s) => ({
      ...s,
      isPlaying: false,
      currentTime: 0,
      duration: durationHintSeconds,
      error: null,
    }));
  }, [questionKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Cleanup on unmount ──────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      stopTTS();
      stopFallback();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [stopTTS, stopFallback]);

  // ── Helpers ─────────────────────────────────────────────────────────────
  const progressPct =
    state.duration > 0 ? (state.currentTime / state.duration) * 100 : 0;

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const modeLabel =
    state.mode === 'tts'
      ? 'AI Narration'
      : state.mode === 'fallback'
        ? 'Demo Audio'
        : 'Audio Clip';

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Headphones className="h-3.5 w-3.5 text-violet-600" />
          {modeLabel}
        </div>
        <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-200">
          {fmt(state.duration)} min
        </span>
      </div>

      {/* Player body */}
      <div className="flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-center sm:gap-5">
        {/* Play / Pause button */}
        <button
          type="button"
          onClick={togglePlay}
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 ${
            state.isPlaying
              ? 'bg-gradient-to-br from-violet-600 to-purple-600 shadow-violet-500/30'
              : 'bg-gradient-to-br from-violet-500 to-purple-500 shadow-violet-500/25 hover:shadow-violet-400/40'
          }`}
          aria-label={state.isPlaying ? 'Pause' : 'Play audio'}
        >
          {state.isPlaying ? (
            <Pause className="h-6 w-6" fill="currentColor" />
          ) : (
            <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
          )}
        </button>

        {/* Seek bar + time */}
        <div className="flex-1 w-full space-y-2">
          <input
            type="range"
            min={0}
            max={state.duration || durationHintSeconds}
            step={0.1}
            value={state.currentTime}
            onChange={handleSeek}
            className="w-full cursor-pointer accent-violet-500"
            aria-label="Seek"
          />
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{fmt(state.currentTime)}</span>
            <span>{fmt(state.duration || durationHintSeconds)}</span>
          </div>
        </div>

        {/* Mute toggle */}
        <button
          type="button"
          onClick={() => setIsMuted((m) => !m)}
          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <VolumeX className="h-5 w-5" />
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Transcript card (TTS mode only — shows the script the AI reads aloud) */}
      {state.mode === 'tts' && scriptText && (
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Transcript
          </p>
          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-600">
            {scriptText}
          </p>
        </div>
      )}

      {/* Footer notice */}
      <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 sm:px-6">
        {state.error ? (
          <div className="flex items-center gap-2 text-xs text-amber-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{state.error}</span>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            {state.mode === 'tts'
              ? 'AI narration plays the transcript. Click play to listen. You may replay as many times as needed.'
              : 'Click play to listen. You may play the audio as many times as needed.'}
          </p>
        )}
      </div>
    </div>
  );
}
