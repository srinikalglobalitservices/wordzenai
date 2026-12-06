"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Sparkles, Volume2, XCircle } from "lucide-react";
import { GrammarContent } from "@/lib/lesson-types";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";
import { submitLessonAttempt } from "@/lib/submitLessonAttempt";

interface Props {
  lessonId: string;
  classLevel: number;
  content: GrammarContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

export function GrammarPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startTime] = useState(() => Date.now());

  const q = content.questions[index];

  useEffect(() => {
    stopSpeaking();
    return () => {
      stopSpeaking();
    };
  }, [index]);

  function handleSelect(opt: string) {
    if (selected) return;
    setSelected(opt);
    if (opt === q.answer) {
      setCorrectCount((c) => c + 1);
    }
  }

  async function handleNext() {
    stopSpeaking();
    if (index < content.questions.length - 1) {
      setIndex((i) => i + 1);
      setSelected(null);
      return;
    }
    setSaving(true);
    setSaveError("");
    const score = Math.round((correctCount / content.questions.length) * 100);
    const feedback = `Grammar Pro! You solved ${correctCount} out of ${content.questions.length} ${content.ruleTitle} challenges.`;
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
      {/* Mini Grammar Guide */}
      <div className="rounded-3xl border border-teal-200 bg-teal-50 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-teal-800">
              Class {classLevel} Grammar Rule
            </span>
            <h3 className="mt-1.5 font-display text-lg font-extrabold text-teal-950">
              {content.ruleTitle}
            </h3>
            <p className="mt-1 text-sm text-teal-900">{content.ruleSummary}</p>
          </div>
          <button
            type="button"
            onClick={() => speakText(`${content.ruleTitle}. ${content.ruleSummary}`, { rate: 0.9 })}
            className="rounded-xl bg-white p-2.5 text-teal-700 hover:bg-teal-100"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {content.examples.map((ex) => (
            <span
              key={ex}
              className="rounded-xl border border-teal-200 bg-white px-3 py-1 text-xs font-bold text-teal-900"
            >
              {ex}
            </span>
          ))}
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
        <p className="text-xs font-bold text-slate-400">
          Challenge {index + 1} of {content.questions.length}
        </p>
        <h4 className="font-display text-xl font-extrabold text-slate-900">{q.prompt}</h4>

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
                  : "border-slate-200 bg-slate-50 text-slate-800 hover:border-teal-400 hover:bg-teal-50"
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
              className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-teal-700"
            >
              <Sparkles className="h-4 w-4" />
              {index < content.questions.length - 1
                ? "Next Question"
                : saving
                ? "Saving..."
                : "Finish Grammar Quest"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
