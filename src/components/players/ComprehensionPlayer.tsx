"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Sparkles, Volume2, XCircle } from "lucide-react";
import { ComprehensionContent } from "@/lib/lesson-types";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";
import { submitLessonAttempt } from "@/lib/submitLessonAttempt";

interface Props {
  lessonId: string;
  classLevel: number;
  content: ComprehensionContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

export function ComprehensionPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startTime] = useState(() => Date.now());

  const q = content.questions[index];

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  function handleSelect(opt: string) {
    if (selected) return;
    setSelected(opt);
    if (opt === q.answer) {
      setCorrectCount((c) => c + 1);
    }
  }

  async function handleNext() {
    if (index < content.questions.length - 1) {
      setIndex((i) => i + 1);
      setSelected(null);
      return;
    }

    stopSpeaking();
    setSaving(true);
    setSaveError("");
    const score = Math.round((correctCount / content.questions.length) * 100);
    const feedback = `Sharp listener & reader! You answered ${correctCount} out of ${content.questions.length} comprehension questions accurately.`;
    const saved = await submitLessonAttempt({
      lessonId,
      score,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      aiFeedback: feedback,
      details: { correctCount, total: content.questions.length },
    });
    setSaving(false);
    if (!saved.ok) {
      setSaveError(saved.error);
      return;
    }
    stopSpeaking();
    onComplete({
      score,
      starsEarned: saved.starsEarned,
      xpEarned: saved.xpEarned,
      feedback,
    });
  }

  return (
    <div className="space-y-6">
      {/* Passage + Audio */}
      <div className="rounded-3xl border border-orange-200 bg-orange-50/70 p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-orange-800">
              Class {classLevel} Comprehension
            </span>
            <h3 className="mt-1 font-display text-xl font-extrabold text-orange-950">
              {content.passageTitle}
            </h3>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => speakText(content.passageText, { rate: 0.88 })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-orange-700"
            >
              <Volume2 className="h-4 w-4" /> Listen to Story
            </button>
            <button
              type="button"
              onClick={stopSpeaking}
              className="rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-bold text-orange-800"
            >
              Stop
            </button>
          </div>
        </div>

        <p className="rounded-2xl bg-white p-4 text-base leading-relaxed text-slate-800">
          {content.passageText}
        </p>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
        <p className="text-xs font-bold text-slate-400">
          Question {index + 1} of {content.questions.length}
        </p>
        <h4 className="font-display text-lg font-extrabold text-slate-900">{q.question}</h4>

        <div className="space-y-2.5">
          {q.options.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={Boolean(selected)}
              onClick={() => handleSelect(opt)}
              className={`w-full rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-bold transition ${
                selected && opt === q.answer
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                  : selected && opt === selected
                  ? "border-rose-400 bg-rose-50 text-rose-900"
                  : "border-slate-200 bg-slate-50 text-slate-800 hover:border-orange-400 hover:bg-orange-50"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {selected && (
          <div
            className={`rounded-2xl border p-4 ${
              selected === q.answer
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <p className="flex items-center gap-2 font-bold text-sm">
              {selected === q.answer ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Correct!
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600" /> Answer: {q.answer}
                </>
              )}
            </p>
            <p className="mt-1 text-xs">{q.explanation}</p>
          </div>
        )}

        {saveError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
            {saveError}
          </p>
        )}

        {selected && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-orange-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-orange-700"
            >
              <Sparkles className="h-4 w-4" />
              {index < content.questions.length - 1
                ? "Next Question"
                : saving
                ? "Saving..."
                : "Finish Comprehension"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
