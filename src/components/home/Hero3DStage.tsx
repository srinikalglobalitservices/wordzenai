"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { Buddy3D, BuddyMood } from "@/components/student/Buddy3D";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";

const INTRO_LINE = "Hi! I'm WordZen, I'm your English speaking partner!";

export function Hero3DStage() {
  const [mood, setMood] = useState<BuddyMood>("speaking");
  const [audioBlocked, setAudioBlocked] = useState(false);
  const greetedRef = useRef(false);
  const lastSpokenAtRef = useRef(0);

  const speakIntro = useCallback((isAutoLoad = false) => {
    const now = Date.now();
    if (now - lastSpokenAtRef.current < 450) return;
    lastSpokenAtRef.current = now;

    setMood("speaking");
    speakText(INTRO_LINE, {
      kidTone: true,
      rate: 0.98,
      pitch: 1.32,
      onStart: () => {
        greetedRef.current = true;
        setAudioBlocked(false);
        setMood("speaking");
      },
      onEnd: () => {
        setMood("happy");
      },
      onBlocked: () => {
        if (isAutoLoad) {
          setAudioBlocked(true);
          setTimeout(() => {
            if (!greetedRef.current) setMood("happy");
          }, 2200);
        }
      },
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const synth = window.speechSynthesis;
    synth.getVoices();

    const tryAutoSpeak = () => {
      if (!greetedRef.current) {
        speakIntro(true);
      }
    };

    const timer = setTimeout(tryAutoSpeak, 200);

    // Retry once voices finish loading asynchronously on Chrome/Windows
    const handleVoicesChanged = () => {
      if (!greetedRef.current) {
        setTimeout(tryAutoSpeak, 80);
      }
    };
    synth.addEventListener?.("voiceschanged", handleVoicesChanged);

    // If browser autoplay policy blocks initial audio, speak on the very first interaction anywhere on the page
    const handleFirstGesture = () => {
      if (!greetedRef.current) {
        speakIntro(false);
      }
      window.removeEventListener("pointerdown", handleFirstGesture, true);
      window.removeEventListener("touchstart", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
    };

    window.addEventListener("pointerdown", handleFirstGesture, true);
    window.addEventListener("touchstart", handleFirstGesture, true);
    window.addEventListener("keydown", handleFirstGesture, true);

    return () => {
      clearTimeout(timer);
      synth.removeEventListener?.("voiceschanged", handleVoicesChanged);
      window.removeEventListener("pointerdown", handleFirstGesture, true);
      window.removeEventListener("touchstart", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
      stopSpeaking();
    };
  }, [speakIntro]);

  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      <div className="scale-125 sm:scale-[1.35]">
        <Buddy3D
          mood={mood}
          size="lg"
          personaName=""
          onTapSpeak={() => speakIntro(false)}
        />
      </div>
      {audioBlocked && (
        <button
          type="button"
          onClick={() => speakIntro(false)}
          title="Tap anywhere or click to hear WordZen speak"
          aria-label="Enable WordZen voice"
          className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-emerald-300 bg-white px-4 py-2 text-xs font-extrabold text-emerald-700 shadow-md animate-bounce hover:bg-emerald-50"
        >
          <Volume2 className="h-4 w-4" /> Tap to hear WordZen speak
        </button>
      )}
    </div>
  );
}
