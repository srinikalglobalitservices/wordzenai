"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Gauge, Mic, MicOff, Sparkles, Volume2 } from "lucide-react";
import { RepeatSpeakContent } from "@/lib/lesson-types";
import { ReadingEvaluation } from "@/lib/ai/tutor";
import {
  isSpeechRecognitionSupported,
  speakText,
  SpeechRecognizerHandle,
  startSpeechRecognition,
  stopSpeaking,
} from "@/lib/speech/browserSpeech";
import { Buddy3D, BuddyMood } from "@/components/student/Buddy3D";
import { submitLessonAttempt } from "@/lib/submitLessonAttempt";

interface Props {
  lessonId: string;
  classLevel: number;
  content: RepeatSpeakContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

export function RepeatSpeakPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [spokenText, setSpokenText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [micSupported] = useState(() => isSpeechRecognitionSupported());
  const [micError, setMicError] = useState("");
  const [itemEval, setItemEval] = useState<ReadingEvaluation | null>(null);
  const [checking, setChecking] = useState(false);
  const [scores, setScores] = useState<Array<{ text: string; score: number; missed: string[] }>>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startTime] = useState(() => Date.now());

  const recognizerRef = useRef<SpeechRecognizerHandle | null>(null);
  const itemStartRef = useRef<number>(0);

  const item = content.items[index];

  function playPrompt(rate = 0.92) {
    setIsSpeaking(true);
    speakText(item.promptText, {
      kidTone: true,
      rate,
      pitch: 1.25,
      onEnd: () => setIsSpeaking(false),
    });
  }

  useEffect(() => {
    stopSpeaking();
    itemStartRef.current = Date.now();
    const timer = window.setTimeout(() => {
      setIsSpeaking(true);
      speakText(item.promptText, {
        kidTone: true,
        rate: 0.92,
        pitch: 1.25,
        onEnd: () => setIsSpeaking(false),
      });
    }, 180);

    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
      recognizerRef.current?.stop();
    };
  }, [index, item.promptText]);

  function toggleMic() {
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
      return;
    }
    stopSpeaking();
    setIsSpeaking(false);
    setMicError("");
    itemStartRef.current = Date.now();
    const handle = startSpeechRecognition({
      continuous: false,
      onTranscript: (text) => setSpokenText(text),
      onError: (err) => {
        setMicError(`Mic note: ${err}. You can type or practice below too.`);
        setIsListening(false);
      },
      onEnd: () => setIsListening(false),
    });
    if (handle) {
      recognizerRef.current = handle;
      setIsListening(true);
    }
  }

  async function handleCheckRepeat() {
    if (!spokenText.trim() || checking) return;
    setChecking(true);
    const durationSeconds = Math.max(4, Math.round((Date.now() - itemStartRef.current) / 1000));
    const res = await fetch("/api/ai/evaluate-reading", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetText: item.promptText,
        spokenText,
        durationSeconds,
        classLevel,
      }),
    });
    const data = (await res.json()) as ReadingEvaluation;
    setChecking(false);
    setItemEval(data);
    setScores((prev) => [
      ...prev,
      { text: item.promptText, score: data.accuracyPercent, missed: data.missedWords },
    ]);
  }

  async function handleNext() {
    stopSpeaking();
    recognizerRef.current?.stop();
    setIsListening(false);
    setIsSpeaking(false);
    if (index < content.items.length - 1) {
      setIndex((i) => i + 1);
      setSpokenText("");
      setItemEval(null);
      setMicError("");
      return;
    }

    setSaving(true);
    setSaveError("");
    const allScores = scores.length > 0 ? scores : [{ text: item.promptText, score: 85, missed: [] }];
    const avgScore = Math.round(
      allScores.reduce((sum, s) => sum + s.score, 0) / allScores.length
    );
    const missedWords = Array.from(new Set(allScores.flatMap((s) => s.missed))).map((word) => ({
      word,
    }));
    const feedback =
      avgScore >= 85
        ? `Clear speaking! You repeated all ${content.items.length} words & sentences with ${avgScore}% pronunciation accuracy.`
        : `Good effort! Practice repeating the highlighted words slowly with WordZen (${avgScore}% accuracy).`;

    const saved = await submitLessonAttempt({
      lessonId,
      score: avgScore,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      transcript: allScores.map((s) => s.text).join(" | "),
      aiFeedback: feedback,
      missedWords,
      details: { items: allScores },
    });
    setSaving(false);
    if (!saved.ok) {
      setSaveError(saved.error);
      return;
    }
    onComplete({
      score: avgScore,
      starsEarned: saved.starsEarned,
      xpEarned: saved.xpEarned,
      feedback,
    });
  }

  const mood: BuddyMood = itemEval && itemEval.accuracyPercent >= 80
    ? "happy"
    : isListening
    ? "listening"
    : isSpeaking
    ? "speaking"
    : "idle";

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-600">
        <span>
          {item.kind === "word" ? "Word Repeat" : "Sentence Repeat"} {index + 1} of{" "}
          {content.items.length} · {content.modeLabel}
        </span>
        <span className="rounded-full bg-cyan-100 px-3 py-1 text-cyan-800">
          Class {classLevel} Repeat &amp; Speak
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-cyan-500 transition-all"
          style={{ width: `${((index + (itemEval ? 1 : 0)) / content.items.length) * 100}%` }}
        />
      </div>

      {/* 2-Column 3D Listen & Repeat Stage */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: 3D Buddy */}
        <div className="flex flex-col items-center justify-center rounded-3xl border border-cyan-200 bg-gradient-to-b from-cyan-50 via-white to-sky-50 p-6 lg:col-span-5">
          <Buddy3D
            mood={mood}
            size="lg"
            personaName="Tap WordZen to Listen"
            speechBubble={
              isListening
                ? "I'm listening. Repeat after me."
                : isSpeaking
                ? item.promptText
                : `Tap Listen, then say: "${item.promptText}"`
            }
            onTapSpeak={() => playPrompt(0.92)}
          />
        </div>

        {/* Right: Word/Sentence Card + Mic Check */}
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-5 text-center">
            <span className="rounded-full bg-white px-3 py-0.5 text-[11px] font-extrabold uppercase text-cyan-800">
              {item.kind === "word" ? "Repeat This Word" : "Repeat This Sentence"}
            </span>
            <p className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              &ldquo;{item.promptText}&rdquo;
            </p>
            <p className="mt-2 text-xs font-semibold text-slate-600">
              Sound guide: <strong>{item.phoneticTip}</strong> · {item.focusTip}
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => playPrompt(0.92)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-cyan-700"
              >
                <Volume2 className="h-4 w-4" /> Listen Normal
              </button>
              <button
                type="button"
                onClick={() => playPrompt(0.7)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300 bg-white px-4 py-2 text-xs font-extrabold text-cyan-900 hover:bg-cyan-50"
              >
                <Gauge className="h-4 w-4" /> Listen Slow
              </button>
            </div>
          </div>

          {/* Mic + Transcript */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={toggleMic}
                className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-md transition ${
                  isListening
                    ? "bg-rose-600 animate-pulse"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {isListening ? "Stop Mic" : micSupported ? "Tap & Repeat Aloud" : "Mic Unavailable (Type Below)"}
              </button>
              <button
                type="button"
                onClick={() => setSpokenText(item.promptText)}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Simulate Repeat
              </button>
            </div>

            {micError && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                {micError}
              </p>
            )}

            <input
              type="text"
              value={spokenText}
              onChange={(e) => !itemEval && setSpokenText(e.target.value)}
              disabled={Boolean(itemEval)}
              placeholder="Your repeated words appear here..."
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {!itemEval ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCheckRepeat}
                disabled={!spokenText.trim() || checking}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                {checking ? "Checking..." : "Check My Pronunciation"}
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-display text-base font-extrabold text-emerald-950">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Pronunciation Match: {itemEval.accuracyPercent}%
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {itemEval.alignment.map((al, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => speakText(al.target, { kidTone: true, rate: 0.78 })}
                    className={`rounded-lg px-2 py-1 text-xs font-bold ${
                      al.status === "matched"
                        ? "bg-emerald-200/70 text-emerald-950"
                        : "bg-amber-200 text-amber-950 underline"
                    }`}
                  >
                    {al.target}
                  </button>
                ))}
              </div>
              {saveError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {saveError}
                </p>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  {index < content.items.length - 1
                    ? "Next Word / Sentence →"
                    : saving
                    ? "Saving..."
                    : "Finish Repeat & Speak"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
