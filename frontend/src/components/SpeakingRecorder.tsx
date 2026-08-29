import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Play, Pause, RefreshCw, AlertCircle } from 'lucide-react';

interface SpeakingRecorderProps {
  /** Unique key for the current question. Used to reset internal state on question change. */
  questionId: string;
  onRecordingComplete: (blob: Blob, duration: number) => void;
  maxDurationSeconds?: number;
  /** Pre-existing recorded response data (when navigating back to a completed question). */
  initialRecording?: {
    url: string;
    isFallback: boolean;
    durationSeconds: number;
  } | null;
  disabled?: boolean;
  /** Callback when transcription becomes available (when speech recognition is supported). */
  onTranscriptionAvailable?: (transcript: string) => void;
}

type RecorderState = 'idle' | 'requesting_permission' | 'recording' | 'recorded' | 'error';
type PermissionState = 'prompt' | 'granted' | 'denied' | 'unavailable';
type SpeechRecognitionState = 'inactive' | 'listening' | 'error' | 'unsupported';

export default function SpeakingRecorder({
  questionId,
  onRecordingComplete,
  maxDurationSeconds = 90,
  initialRecording,
  disabled = false,
  onTranscriptionAvailable,
}: SpeakingRecorderProps) {
  // Track the question ID we're currently rendering for; used to detect
  // late callbacks from a previous question's MediaRecorder.
  const mountedQuestionIdRef = useRef<string>(questionId);

  // All local UI state. When questionId changes, the useEffect below resets these.
  const [recorderState, setRecorderState] = useState<RecorderState>(
    initialRecording ? 'recorded' : 'idle'
  );
  const [permissionState, setPermissionState] = useState<PermissionState>('prompt');
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(
    initialRecording && !initialRecording.isFallback ? initialRecording.url : null
  );
  const [recordedDuration, setRecordedDuration] = useState(
    initialRecording?.durationSeconds ?? 0
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [showFallbackInput, setShowFallbackInput] = useState(
    initialRecording?.isFallback ?? false
  );
  const [fallbackText, setFallbackText] = useState(
    initialRecording?.isFallback ? initialRecording.url : ''
  );
  const [submittedFallback, setSubmittedFallback] = useState(
    initialRecording?.isFallback ?? false
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Speech recognition refs and state
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [speechRecognitionState, setSpeechRecognitionState] = useState<SpeechRecognitionState>('inactive');
  const [transcript, setTranscript] = useState<string>('');

  // ── Question-change reset ──────────────────────────────────────────────
  // When questionId changes, fully tear down any active recording, clear the
  // timer, revoke any locally-created object URL, and reset the local UI
  // state so the recorder shows a fresh interface for the new question.
  useEffect(() => {
    mountedQuestionIdRef.current = questionId;

    // Stop any active recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        /* ignore */
      }
    }
    mediaRecorderRef.current = null;

    // Stop any active media stream tracks
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    // Clear the recording timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Pause any in-progress audio playback
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        /* ignore */
      }
      audioRef.current = null;
    }

    // Reset speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }

    // Reset local UI state
    setRecorderState(initialRecording ? 'recorded' : 'idle');
    setPermissionState('prompt');
    setRecordingDuration(0);
    setIsPlaying(false);
    setShowFallbackInput(initialRecording?.isFallback ?? false);
    setFallbackText(initialRecording?.isFallback ? initialRecording.url : '');
    setSubmittedFallback(initialRecording?.isFallback ?? false);
    setRecordedDuration(initialRecording?.durationSeconds ?? 0);

    // For audio initial recordings we keep the url (it's the parent's).
    // For fallback initial recordings we store the text in fallbackText.
    if (initialRecording && !initialRecording.isFallback) {
      setRecordedUrl(initialRecording.url);
    } else {
      setRecordedUrl(null);
    }

    setTranscript('');
    setSpeechRecognitionState('inactive');
    chunksRef.current = [];

    // Cleanup on question change OR unmount: stop tracks, clear timer
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          /* ignore */
        }
      }
      mediaRecorderRef.current = null;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          /* ignore */
        }
        recognitionRef.current = null;
      }
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch {
          /* ignore */
        }
        audioRef.current = null;
      }
    };
    // We intentionally only re-run when questionId changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId]);

  // Initialize speech recognition when component mounts
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognitionCtor();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setSpeechRecognitionState('listening');
      };

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
          } else {
            interimTranscript += result[0].transcript;
          }
        }

        setTranscript(finalTranscript + (interimTranscript ? ' ' + interimTranscript : ''));

        if (finalTranscript) {
          onTranscriptionAvailable?.(finalTranscript.trim());
        }
      };

      recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        setSpeechRecognitionState('error');
      };

      recognitionRef.current.onend = () => {
        setSpeechRecognitionState('inactive');
      };

      setSpeechRecognitionState('inactive');
    } else {
      setSpeechRecognitionState('unsupported');
    }
  }, [onTranscriptionAvailable]);

  const startRecording = useCallback(async () => {
    if (disabled) return;

    // Clear any previous recording's object URL — the new blob will get its own.
    if (recordedUrl) {
      try {
        URL.revokeObjectURL(recordedUrl);
      } catch {
        /* ignore */
      }
      setRecordedUrl(null);
    }

    setRecorderState('requesting_permission');
    setRecordingDuration(0);
    chunksRef.current = [];
    setTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // If the user navigated away while we were requesting the stream, bail out
      // and release it so we don't leak the mic.
      if (mountedQuestionIdRef.current !== questionId) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      mediaStreamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const captureQuestionId = questionId;
      const captureDurationRef = { current: 0 };

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // If the user navigated away during the stop event, drop the result
        // and free the stream. This prevents stale callbacks from updating
        // the new question's state.
        if (mountedQuestionIdRef.current !== captureQuestionId) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const finalDuration = captureDurationRef.current;
        setRecordedBlob(url); // store locally for cleanup tracking
        setRecordedUrl(url);
        setRecordedDuration(finalDuration);
        onRecordingComplete(blob, finalDuration);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setRecorderState('recorded');

        // Stop speech recognition when recording stops
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch {
            /* ignore */
          }
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      setRecorderState('recording');
      setPermissionState('granted');
      setRecordingDuration(0);
      captureDurationRef.current = 0;

      // Start speech recognition when recording starts
      if (recognitionRef.current && speechRecognitionState !== 'listening') {
        try {
          recognitionRef.current.start();
          setSpeechRecognitionState('listening');
        } catch (error) {
          console.error('Failed to start speech recognition:', error);
          setSpeechRecognitionState('error');
        }
      }

      timerRef.current = window.setInterval(() => {
        // If user navigated away, stop the timer and bail.
        if (mountedQuestionIdRef.current !== captureQuestionId) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return;
        }
        captureDurationRef.current += 1;
        setRecordingDuration(captureDurationRef.current);
        if (captureDurationRef.current >= maxDurationSeconds) {
          // Auto-stop when max duration is reached
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
          }
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
        }
      }, 1000);
    } catch (error) {
      console.error('Microphone error:', error);
      setPermissionState('denied');
      setRecorderState('error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, maxDurationSeconds, questionId, recordedUrl, onRecordingComplete]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Stop speech recognition when recording stops
    if (recognitionRef.current && speechRecognitionState === 'listening') {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
    }
  }, [speechRecognitionState]);

  const togglePlay = useCallback(() => {
    if (!recordedUrl) return;

    if (!audioRef.current || audioRef.current.src !== recordedUrl) {
      audioRef.current = new Audio(recordedUrl);
      audioRef.current.onended = () => setIsPlaying(false);
    }

    if (isPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [recordedUrl, isPlaying]);

  const reRecord = useCallback(() => {
    if (recordedUrl) {
      try {
        URL.revokeObjectURL(recordedUrl);
      } catch {
        /* ignore */
      }
    }
    setRecordedUrl(null);
    setRecordedDuration(0);
    setRecordingDuration(0);
    setRecorderState('idle');
    setIsPlaying(false);
    setShowFallbackInput(false);
    setFallbackText('');
    setSubmittedFallback(false);
    setTranscript('');
    setSpeechRecognitionState('inactive');

    // Stop speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
    }
  }, [recordedUrl]);

  const handleFallbackSubmit = useCallback(() => {
    if (fallbackText.trim()) {
      // Create a text/plain blob for consistency with audio path
      const blob = new Blob([fallbackText], { type: 'text/plain' });
      const estimatedDuration = Math.max(
        5,
        Math.ceil(fallbackText.split(/\s+/).filter(Boolean).length / 2.5)
      );
      onRecordingComplete(blob, estimatedDuration);
      setRecordedDuration(estimatedDuration);
      setRecorderState('recorded');
      setSubmittedFallback(true);

      // Stop speech recognition when using fallback
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          /* ignore */
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallbackText]);

  // Track a local "blob url" for cleanup reference (no functional effect,
  // just keeps the cleanup function able to revoke it if needed).
  const [, setRecordedBlob] = useState<string | null>(null);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Derived: do we currently have a saved response (audio or fallback)?
  const hasSavedAudioResponse = !!recordedUrl && !submittedFallback;
  const hasSavedFallbackResponse = submittedFallback && fallbackText.trim().length > 0;
  const hasSavedResponse = hasSavedAudioResponse || hasSavedFallbackResponse;
  const showStartMic = recorderState !== 'recording' && !hasSavedResponse;
  const showTranscription = speechRecognitionState === 'listening' && transcript.length > 0;

  // Render based on permission state (denied shows fallback only)
  if (permissionState === 'denied' || recorderState === 'error') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 ring-1 ring-inset ring-amber-200">
            <AlertCircle className="h-7 w-7 text-amber-600" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            Microphone Access Required
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            To record your spoken response, please allow microphone access in your browser settings.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Alternatively, you can type your response below.
          </p>
        </div>

        {/* Fallback text input */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700">
            Type your response
          </label>
          <textarea
            value={fallbackText}
            onChange={(e) => setFallbackText(e.target.value)}
            placeholder="Type your answer here..."
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
            rows={4}
          />
          <button
            type="button"
            onClick={handleFallbackSubmit}
            disabled={!fallbackText.trim()}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:from-rose-400 hover:to-pink-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit Response
          </button>
        </div>
      </div>
    );
  }

  // Recording UI
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      {/* Speech recognition status indicator */}
      {speechRecognitionState === 'listening' && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 border border-blue-200 p-3">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-sm font-medium text-blue-700">Listening...</span>
          </div>
          {transcript && (
            <div className="text-xs text-blue-600 italic max-w-xs truncate">
              "{transcript.slice(0, 50)}..."
            </div>
          )}
        </div>
      )}

      {/* Recording button area */}
      <div className="flex flex-col items-center gap-6">
        {/* Timer display */}
        <div className="text-center">
          <div
            className={`text-4xl font-mono font-bold ${
              recorderState === 'recording' ? 'text-rose-600' : 'text-slate-700'
            }`}
          >
            {formatTime(recorderState === 'recording' ? recordingDuration : recordedDuration)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {recorderState === 'recording' ? (
              <span>Recording... Max: {formatTime(maxDurationSeconds)}</span>
            ) : recorderState === 'recorded' ? (
              <span>Duration: {formatTime(recordedDuration)}</span>
            ) : (
              <span>Max time: {formatTime(maxDurationSeconds)}</span>
            )}
          </div>
        </div>

        {/* Record button */}
        <div className="flex items-center gap-4">
          {showStartMic && (
            <button
              type="button"
              onClick={startRecording}
              disabled={disabled || recorderState === 'requesting_permission'}
              className={`flex h-20 w-20 items-center justify-center rounded-full transition-all duration-200 ${
                recorderState === 'requesting_permission'
                  ? 'bg-slate-200 text-slate-400 cursor-wait'
                  : 'bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/30 hover:from-rose-400 hover:to-pink-400 hover:shadow-rose-400/40 hover:scale-105'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              aria-label="Start recording"
            >
              {recorderState === 'requesting_permission' ? (
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
              ) : (
                <Mic className="h-8 w-8" />
              )}
            </button>
          )}

          {recorderState === 'recording' && (
            <button
              type="button"
              onClick={stopRecording}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-rose-600 to-red-600 text-white shadow-lg shadow-rose-600/30 hover:from-rose-500 hover:to-red-500 hover:shadow-rose-500/40 animate-pulse"
              aria-label="Stop recording"
            >
              <Square className="h-8 w-8" />
            </button>
          )}

          {recorderState === 'recorded' && (
            <div className="flex items-center gap-4">
              {/* Play button (only for audio) */}
              {hasSavedAudioResponse && (
                <button
                  type="button"
                  onClick={togglePlay}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-700 shadow-sm transition-all hover:bg-slate-200"
                  aria-label={isPlaying ? 'Pause' : 'Play recording'}
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6" />
                  ) : (
                    <Play className="h-6 w-6" />
                  )}
                </button>
              )}

              {/* Re-record button */}
              <button
                type="button"
                onClick={reRecord}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-700 shadow-sm transition-all hover:bg-slate-200"
                aria-label="Re-record"
              >
                <RefreshCw className="h-6 w-6" />
              </button>

              {/* Done indicator */}
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Status text */}
        <div className="text-center">
          {recorderState === 'idle' && !hasSavedResponse && (
            <p className="text-sm text-slate-600">Tap the microphone to start recording</p>
          )}
          {recorderState === 'requesting_permission' && (
            <p className="text-sm text-slate-600">Requesting microphone access...</p>
          )}
          {recorderState === 'recording' && (
            <p className="text-sm font-medium text-rose-600">Recording in progress...</p>
          )}
          {recorderState === 'recorded' && hasSavedFallbackResponse && (
            <p className="text-sm font-medium text-emerald-600">
              Text response saved! Tap re-record to try again.
            </p>
          )}
          {recorderState === 'recorded' && hasSavedAudioResponse && (
            <p className="text-sm font-medium text-emerald-600">
              Recording saved! Tap re-record to try again.
            </p>
          )}
          {speechRecognitionState === 'unsupported' && (
            <p className="text-xs text-amber-600 mt-2">
              Automatic transcription is not available in this browser.
            </p>
          )}
          {speechRecognitionState === 'error' && (
            <p className="text-xs text-rose-600 mt-2">
              Speech recognition encountered an error. Transcription unavailable.
            </p>
          )}
        </div>

        {/* Show submitted fallback text in a read-only card */}
        {hasSavedFallbackResponse && (
          <div className="w-full rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Your text response
            </p>
            <p className="mt-1 text-sm text-slate-700 whitespace-pre-wrap">
              {fallbackText}
            </p>
          </div>
        )}
      </div>

      {/* Fallback option — only show in idle / before any submission */}
      {recorderState === 'idle' && !hasSavedResponse && !showFallbackInput && (
        <div className="mt-6 border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={() => setShowFallbackInput(true)}
            className="w-full text-center text-sm text-slate-500 hover:text-slate-700"
          >
            Prefer to type instead? Click here.
          </button>
        </div>
      )}

      {/* Fallback text input */}
      {showFallbackInput && recorderState === 'idle' && !hasSavedResponse && (
        <div className="mt-6 border-t border-slate-100 pt-6">
          <label className="block text-sm font-medium text-slate-700">
            Type your response
          </label>
          <textarea
            value={fallbackText}
            onChange={(e) => setFallbackText(e.target.value)}
            placeholder="Type your answer here..."
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
            rows={4}
          />
          <button
            type="button"
            onClick={handleFallbackSubmit}
            disabled={!fallbackText.trim()}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:from-rose-400 hover:to-pink-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit Response
          </button>
        </div>
      )}
    </div>
  );
}