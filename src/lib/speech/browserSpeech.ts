"use client";

let speechGeneration = 0;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;

export function speakText(
  text: string,
  options?: {
    rate?: number;
    pitch?: number;
    kidTone?: boolean;
    onStart?: () => void;
    onWordBoundary?: (charIndex: number) => void;
    onEnd?: () => void;
    onBlocked?: () => void;
  }
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onEnd?.();
    return;
  }

  speechGeneration += 1;
  const myGeneration = speechGeneration;

  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  const synth = window.speechSynthesis;
  const neededCancel = synth.speaking || synth.pending;
  if (neededCancel) {
    synth.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = options?.rate ?? (options?.kidTone ? 0.98 : 0.92);
  utterance.pitch = options?.pitch ?? (options?.kidTone ? 1.32 : 1.05);

  const assignPreferredVoice = () => {
    if (!options?.kidTone) return;
    const voices = synth.getVoices();
    const localEn = voices.filter((v) => /^en/i.test(v.lang) && v.localService);
    const anyEn = voices.filter((v) => /^en/i.test(v.lang));
    const pool = localEn.length > 0 ? localEn : anyEn;

    const preferred =
      pool.find((v) => /(zira|aria|jenny|samantha|hazel|susan|natural|female)/i.test(v.name)) ||
      pool[0];
    if (preferred) {
      utterance.voice = preferred;
    }
  };
  assignPreferredVoice();

  let hasStarted = false;
  let finished = false;

  utterance.onstart = () => {
    if (myGeneration !== speechGeneration) return;
    hasStarted = true;
    options?.onStart?.();
  };

  if (options?.onWordBoundary) {
    utterance.onboundary = (event) => {
      if (myGeneration !== speechGeneration) return;
      if (event.name === "word") {
        options.onWordBoundary?.(event.charIndex);
      }
    };
  }

  utterance.onend = () => {
    if (finished) return;
    finished = true;
    if (myGeneration !== speechGeneration) return;
    options?.onEnd?.();
  };

  utterance.onerror = (event) => {
    if (finished) return;
    finished = true;
    if (myGeneration !== speechGeneration) return;
    if (event.error === "not-allowed" || !hasStarted) {
      options?.onBlocked?.();
      return;
    }
    options?.onEnd?.();
  };

  const startSpeak = () => {
    pendingSpeakTimer = null;
    if (myGeneration !== speechGeneration) return;
    assignPreferredVoice();
    synth.speak(utterance);
    // Workaround for Chromium/Windows speechSynthesis occasionally sticking in paused state
    if (synth.paused) {
      synth.resume();
    }
    if (options?.onBlocked) {
      setTimeout(() => {
        if (myGeneration === speechGeneration && !hasStarted && !finished && !synth.speaking) {
          options.onBlocked?.();
        }
      }, 850);
    }
  };

  // Synchronous start keeps browser user-gesture activation intact; defer slightly only after cancel()
  if (neededCancel) {
    pendingSpeakTimer = setTimeout(startSpeak, 60);
  } else {
    startSpeak();
  }
}

export function stopSpeaking() {
  speechGeneration += 1;
  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeechRecognizerHandle {
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startSpeechRecognition(callbacks: {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError?: (err: string) => void;
  onEnd?: () => void;
  continuous?: boolean;
}): SpeechRecognizerHandle | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Rec) {
    callbacks.onError?.(
      "Voice mic recognition is not supported in this browser. Use the text box below!"
    );
    return null;
  }

  const recognition = new Rec();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = callbacks.continuous ?? false;

  recognition.onresult = (event: SpeechRecognitionEventLike) => {
    let combined = "";
    let isFinal = false;
    for (let i = 0; i < event.results.length; i++) {
      combined += event.results[i][0].transcript + " ";
      if (event.results[i].isFinal) isFinal = true;
    }
    callbacks.onTranscript(combined.trim(), isFinal);
  };

  recognition.onerror = (event: { error?: string }) => {
    callbacks.onError?.(event.error || "Microphone error");
  };

  recognition.onend = () => {
    callbacks.onEnd?.();
  };

  recognition.start();
  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
    },
  };
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
