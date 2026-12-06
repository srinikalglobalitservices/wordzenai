"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Gauge, Mic, MicOff, Sparkles, Square, Volume2 } from "lucide-react";
import { ReadingContent } from "@/lib/lesson-types";
import { ReadingEvaluation } from "@/lib/ai/tutor";
import {
  isSpeechRecognitionSupported,
  speakText,
  SpeechRecognizerHandle,
  startSpeechRecognition,
  stopSpeaking,
} from "@/lib/speech/browserSpeech";
import { submitLessonAttempt } from "@/lib/submitLessonAttempt";

interface Props {
  lessonId: string;
  classLevel: number;
  content: ReadingContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

export function ReadingPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [activeCharIndex, setActiveCharIndex] = useState<number>(-1);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [micSupported] = useState(() => isSpeechRecognitionSupported());
  const [micError, setMicError] = useState("");
  const [evaluation, setEvaluation] = useState<ReadingEvaluation | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const recognizerRef = useRef<SpeechRecognizerHandle | null>(null);
  const recordStartRef = useRef<number>(0);

  const wordOffsets = useMemo(() => {
    const words = content.passageText.split(/\s+/).filter(Boolean);
    const offsets: Array<{ word: string; start: number; end: number }> = [];
    let cursor = 0;
    for (const word of words) {
      const start = cursor;
      const end = start + word.length;
      offsets.push({ word, start, end });
      cursor = end + 1;
    }
    return offsets;
  }, [content.passageText]);

  useEffect(() => {
    recordStartRef.current = Date.now();
    return () => {
      stopSpeaking();
      recognizerRef.current?.stop();
    };
  }, []);

  function handleListenModel(rate: number) {
    setActiveCharIndex(0);
    speakText(content.passageText, {
      rate,
      onWordBoundary: (idx) => setActiveCharIndex(idx),
      onEnd: () => setActiveCharIndex(-1),
    });
  }

  function startReadingMic() {
    stopSpeaking();
    setMicError("");
    setEvaluation(null);
    recordStartRef.current = Date.now();
    const handle = startSpeechRecognition({
      continuous: true,
      onTranscript: (text) => setTranscript(text),
      onError: (err) => {
        setMicError(`Mic note: ${err}. You can also type or edit your spoken lines below.`);
        setIsListening(false);
      },
      onEnd: () => setIsListening(false),
    });
    if (handle) {
      recognizerRef.current = handle;
      setIsListening(true);
    }
  }

  function stopReadingMic() {
    recognizerRef.current?.stop();
    setIsListening(false);
  }

  async function handleEvaluate() {
    if (!transcript.trim()) return;
    setEvaluating(true);
    const durationSeconds = Math.max(8, Math.round((Date.now() - recordStartRef.current) / 1000));
    const res = await fetch("/api/ai/evaluate-reading", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetText: content.passageText,
        spokenText: transcript,
        durationSeconds,
        classLevel,
      }),
    });
    const data = (await res.json()) as ReadingEvaluation;
    setEvaluation(data);
    setEvaluating(false);
  }

  async function handleSaveAttempt() {
    if (!evaluation) return;
    setSaving(true);
    setSaveError("");
    const saved = await submitLessonAttempt({
      lessonId,
      score: evaluation.accuracyPercent,
      durationSeconds: Math.max(10, Math.round((Date.now() - recordStartRef.current) / 1000)),
      transcript,
      aiFeedback: evaluation.feedback,
      missedWords: evaluation.missedWords.map((w) => ({ word: w })),
      details: {
        accuracyPercent: evaluation.accuracyPercent,
        estimatedWpm: evaluation.estimatedWpm,
        missedWords: evaluation.missedWords,
      },
    });
    setSaving(false);
    if (!saved.ok) {
      setSaveError(saved.error);
      return;
    }
    stopSpeaking();
    recognizerRef.current?.stop();
    onComplete({
      score: evaluation.accuracyPercent,
      starsEarned: saved.starsEarned,
      xpEarned: saved.xpEarned,
      feedback: evaluation.feedback,
    });
  }

  return (
    <div className="space-y-6">
      {/* Audio Coach Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
        <div>
          <h3 className="font-display text-lg font-extrabold text-sky-950">{content.passageTitle}</h3>
          <p className="text-xs text-sky-700">
            Target pace for Class {classLevel}: ~{content.targetWpm} WPM · {content.expressionTips}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleListenModel(0.75)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white px-3.5 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100"
          >
            <Gauge className="h-4 w-4" /> Slow Read (0.75x)
          </button>
          <button
            type="button"
            onClick={() => handleListenModel(1.0)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-700"
          >
            <Volume2 className="h-4 w-4" /> Listen Normal
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveCharIndex(-1);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            <Square className="h-3 w-3" /> Stop
          </button>
        </div>
      </div>

      {/* Passage Box with Interactive Tap-to-Hear Words */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Tap any word to hear its pronunciation
        </p>
        <p className="font-display text-xl leading-relaxed text-slate-900 sm:text-2xl">
          {wordOffsets.map(({ word, start, end }, idx) => {
            const isHighlighted = activeCharIndex >= start && activeCharIndex <= end;
            return (
              <button
                key={`${idx}-${word}`}
                type="button"
                onClick={() => speakText(word.replace(/[^a-zA-Z']/g, ""), { rate: 0.8 })}
                className={`mr-2 inline-block rounded-lg px-1 transition ${
                  isHighlighted
                    ? "bg-amber-300 text-slate-950 font-extrabold scale-105"
                    : "hover:bg-sky-100 hover:text-sky-800"
                }`}
              >
                {word}
              </button>
            );
          })}
        </p>
      </div>

      {/* Mic Recording & Transcript Box */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-extrabold text-slate-900">
              Your Turn to Read Aloud
            </h4>
            <p className="text-xs text-slate-500">
              {micSupported
                ? "Click Start Reading, read the passage clearly, then click Stop & Check!"
                : "Your browser doesn't support live mic speech—type or paste your practice reading below to test AI alignment!"}
            </p>
          </div>
          <div className="flex gap-2">
            {!isListening ? (
              <button
                type="button"
                onClick={startReadingMic}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
              >
                <Mic className="h-4 w-4" /> Start Reading
              </button>
            ) : (
              <button
                type="button"
                onClick={stopReadingMic}
                className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-extrabold text-white shadow-md animate-pulse"
              >
                <MicOff className="h-4 w-4" /> Stop Mic
              </button>
            )}
          </div>
        </div>

        {micError && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            {micError}
          </p>
        )}

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-bold text-slate-600">
              Captured Speech (editable fallback if practicing without mic):
            </label>
            <button
              type="button"
              onClick={() => setTranscript(content.passageText)}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Simulate Sample Read-Aloud
            </button>
          </div>
          <textarea
            rows={3}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your spoken words will appear here as you read aloud..."
            className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleEvaluate}
            disabled={!transcript.trim() || evaluating}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700 disabled:opacity-40"
          >
            <Sparkles className="h-4 w-4" />
            {evaluating ? "Analyzing Pronunciation..." : "Check My Reading with AI"}
          </button>
        </div>
      </div>

      {/* AI Reading Feedback Card */}
      {evaluation && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-display text-lg font-extrabold text-emerald-950">
                AI Reading Coach Report
              </h4>
              <p className="mt-1 text-sm text-emerald-900">{evaluation.feedback}</p>
            </div>
            <div className="flex gap-3">
              <div className="rounded-2xl bg-white px-4 py-2 text-center shadow-xs">
                <p className="text-[11px] font-bold text-slate-500">Accuracy</p>
                <p className="font-display text-xl font-extrabold text-emerald-600">
                  {evaluation.accuracyPercent}%
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-2 text-center shadow-xs">
                <p className="text-[11px] font-bold text-slate-500">Speed</p>
                <p className="font-display text-xl font-extrabold text-sky-600">
                  {evaluation.estimatedWpm} WPM
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4">
            <p className="mb-2 text-xs font-bold text-slate-500">
              Word-by-Word Check (tap orange words to hear them):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {evaluation.alignment.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => speakText(item.target, { rate: 0.75 })}
                  className={`rounded-lg px-2 py-1 text-sm font-semibold ${
                    item.status === "matched"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900 underline decoration-wavy"
                  }`}
                >
                  {item.target}
                </button>
              ))}
            </div>
          </div>

          {saveError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
              {saveError}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSaveAttempt}
              disabled={saving}
              className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Claim Stars & Finish"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
