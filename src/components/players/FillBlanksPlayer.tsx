"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, HelpCircle, Sparkles, Volume2, XCircle } from "lucide-react";
import { FillBlanksContent } from "@/lib/lesson-types";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";
import { submitLessonAttempt } from "@/lib/submitLessonAttempt";

interface Props {
  lessonId: string;
  classLevel: number;
  content: FillBlanksContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

export function FillBlanksPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [answerInput, setAnswerInput] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [checked, setChecked] = useState<{ correct: boolean } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startTime] = useState(() => Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);

  const item = content.items[index];

  useEffect(() => {
    stopSpeaking();
    inputRef.current?.focus();
    return () => {
      stopSpeaking();
    };
  }, [index]);

  function handleCheck(selectedValue?: string) {
    if (checked) return;
    const val = (selectedValue ?? answerInput).trim();
    if (!val) return;
    setAnswerInput(val);
    const isCorrect = val.toLowerCase() === item.answer.toLowerCase();
    setChecked({ correct: isCorrect });
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      speakText(`${item.sentenceBefore} ${item.answer} ${item.sentenceAfter}`, { rate: 0.92 });
    }
  }

  async function handleNext() {
    stopSpeaking();
    if (index < content.items.length - 1) {
      setIndex((i) => i + 1);
      setAnswerInput("");
      setShowHint(false);
      setChecked(null);
      return;
    }

    setSaving(true);
    setSaveError("");
    const score = Math.round((correctCount / content.items.length) * 100);
    const feedback =
      score >= 75
        ? `Sharp grammar! You got ${correctCount} out of ${content.items.length} blanks right.`
        : `Good effort! Review the grammar tips on the ${content.items.length - correctCount} tricky sentences.`;

    const saved = await submitLessonAttempt({
      lessonId,
      score,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      aiFeedback: feedback,
      details: { correctCount, total: content.items.length },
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
      <div className="flex items-center justify-between text-xs font-bold text-slate-600">
        <span>
          Question {index + 1} of {content.items.length} · {content.instructions}
        </span>
        <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-800">
          Class {classLevel}
        </span>
      </div>

      <div className="rounded-3xl border border-violet-200 bg-white p-6 shadow-xs sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <p className="font-display text-xl font-bold leading-relaxed text-slate-900 sm:text-2xl">
            {item.sentenceBefore}
            <span className="mx-1.5 inline-block min-w-[90px] border-b-4 border-violet-400 px-3 text-center text-violet-700">
              {answerInput || "____"}
            </span>
            {item.sentenceAfter}
          </p>
          <button
            type="button"
            onClick={() =>
              speakText(`${item.sentenceBefore} blank ${item.sentenceAfter}`, { rate: 0.88 })
            }
            className="shrink-0 rounded-2xl bg-violet-50 p-3 text-violet-700 hover:bg-violet-100"
            title="Listen to sentence"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        {/* Options (if provided) or Typed Input */}
        {item.options && item.options.length > 0 && !content.typedOnly ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {item.options.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={Boolean(checked)}
                onClick={() => handleCheck(opt)}
                className={`rounded-2xl border-2 px-5 py-3.5 text-left font-display text-lg font-extrabold transition ${
                  checked && opt.toLowerCase() === item.answer.toLowerCase()
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                    : checked && opt === answerInput && !checked.correct
                    ? "border-rose-400 bg-rose-50 text-rose-900"
                    : "border-slate-200 bg-slate-50 text-slate-800 hover:border-violet-400 hover:bg-violet-50"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <input
              ref={inputRef}
              type="text"
              value={answerInput}
              onChange={(e) => !checked && setAnswerInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (checked) void handleNext();
                  else handleCheck();
                }
              }}
              disabled={Boolean(checked)}
              autoFocus
              placeholder="Type the exact missing word..."
              className="flex-1 rounded-2xl border-2 border-slate-200 px-4 py-3 font-display text-lg font-bold focus:border-violet-500 focus:outline-none"
            />
            {!checked && (
              <button
                type="button"
                onClick={() => handleCheck()}
                disabled={!answerInput.trim()}
                className="rounded-2xl bg-violet-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-violet-700 disabled:opacity-40"
              >
                Check Answer
              </button>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowHint((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:underline"
          >
            <HelpCircle className="h-4 w-4" />
            {showHint ? `Hint: ${item.hint}` : "Need a Hint?"}
          </button>
        </div>

        {checked && (
          <div
            className={`rounded-2xl border p-4 ${
              checked.correct
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <p className="flex items-center gap-2 font-display text-base font-extrabold">
              {checked.correct ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Correct!
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  Right answer: <span className="underline">{item.answer}</span>
                </>
              )}
            </p>
            <p className="mt-1 text-xs">{item.grammarTip}</p>
          </div>
        )}

        {saveError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
            {saveError}
          </p>
        )}

        {checked && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700"
            >
              <Sparkles className="h-4 w-4" />
              {index < content.items.length - 1
                ? "Next Blank"
                : saving
                ? "Saving..."
                : "Finish Fill in the Blanks"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
