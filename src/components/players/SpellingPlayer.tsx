"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Gauge,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import { SpellingContent } from "@/lib/lesson-types";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";
import { submitLessonAttempt } from "@/lib/submitLessonAttempt";

interface Props {
  lessonId: string;
  classLevel: number;
  content: SpellingContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

function scrambleWord(word: string): string[] {
  const letters = word.split("");
  for (let i = letters.length - 1; i > 0; i--) {
    const j = (i * 7 + word.length) % (i + 1);
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  if (letters.join("") === word && letters.length > 1) {
    [letters[0], letters[letters.length - 1]] = [letters[letters.length - 1], letters[0]];
  }
  return letters;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function SpellingPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [showPatternHint, setShowPatternHint] = useState(false);
  const [checked, setChecked] = useState<{ correct: boolean; target: string } | null>(null);
  const [results, setResults] = useState<Array<{ word: string; correct: boolean; exampleSentence: string }>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startTime] = useState(() => Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);

  const current = content.words[index];
  const scrambledTiles = useMemo(() => scrambleWord(current.word), [current.word]);
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([]);

  // Cancel any prior question's audio, focus input, and pronounce ONLY the active word cleanly
  useEffect(() => {
    stopSpeaking();
    const timer = window.setTimeout(() => {
      speakText(current.word, { rate: 0.9 });
      inputRef.current?.focus();
    }, 180);

    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, [index, current.word]);

  function playWord(slow = false) {
    speakText(current.word, { rate: slow ? 0.65 : 0.9 });
  }

  function playSentence() {
    speakText(`${current.word}. ${current.exampleSentence}`, { rate: 0.88 });
  }

  function handleTileTap(tileIdx: number, char: string) {
    if (checked || usedTileIndices.includes(tileIdx)) return;
    setUsedTileIndices((prev) => [...prev, tileIdx]);
    setTyped((prev) => prev + char);
  }

  function clearInput() {
    if (checked) return;
    setTyped("");
    setUsedTileIndices([]);
  }

  function handleCheck() {
    if (!typed.trim() || checked) return;
    const isCorrect = typed.trim().toLowerCase() === current.word.toLowerCase();
    setChecked({ correct: isCorrect, target: current.word });
    setResults((prev) => [
      ...prev,
      { word: current.word, correct: isCorrect, exampleSentence: current.exampleSentence },
    ]);
    if (isCorrect) {
      speakText(`Correct! ${current.word}`, { rate: 0.95 });
    } else {
      speakText(`Check the spelling: ${current.word}`, { rate: 0.85 });
    }
  }

  async function handleNext() {
    stopSpeaking();
    if (index < content.words.length - 1) {
      setIndex((i) => i + 1);
      setTyped("");
      setUsedTileIndices([]);
      setShowPatternHint(false);
      setChecked(null);
      return;
    }

    setSubmitting(true);
    setSaveError("");
    const correctCount = results.filter((r) => r.correct).length;
    const score = Math.round((correctCount / content.words.length) * 100);
    const missedWords = results
      .filter((r) => !r.correct)
      .map((r) => ({ word: r.word, exampleSentence: r.exampleSentence }));
    const masteredWords = results.filter((r) => r.correct).map((r) => r.word);
    const feedback =
      score >= 80
        ? `Great accuracy! You spelled ${correctCount} out of ${content.words.length} Class ${classLevel} words correctly.`
        : `Good practice! You got ${correctCount}/${content.words.length}. Missed words were added to your Tricky Words list to review.`;

    const saved = await submitLessonAttempt({
      lessonId,
      score,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      aiFeedback: feedback,
      missedWords,
      masteredWords,
      details: { results },
    });
    setSubmitting(false);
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
      {/* Progress Bar */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-600">
        <span>
          Word {index + 1} of {content.words.length} · {content.modeLabel}
        </span>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
          Class {classLevel} Tier
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-amber-500 transition-all"
          style={{ width: `${((index + (checked ? 1 : 0)) / content.words.length) * 100}%` }}
        />
      </div>

      {/* Audio Prompt Card */}
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 text-center">
        <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
          Listen &amp; Spell the Word
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => playWord(false)}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-amber-600 transition"
          >
            <Volume2 className="h-5 w-5" /> Hear Word
          </button>
          <button
            type="button"
            onClick={() => playWord(true)}
            className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-4 py-3 text-sm font-bold text-amber-800 hover:bg-amber-50 transition"
          >
            <Gauge className="h-4 w-4" /> Slow Phonics
          </button>
          <button
            type="button"
            onClick={playSentence}
            className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-4 py-3 text-sm font-bold text-amber-800 hover:bg-amber-50 transition"
          >
            <MessageSquare className="h-4 w-4" /> Hear in Sentence
          </button>
        </div>

        <p className="mt-4 text-sm font-medium text-slate-700">
          Example: &ldquo;
          {current.exampleSentence.replace(
            new RegExp(`\\b${escapeRegExp(current.word)}\\b`, "gi"),
            "______"
          )}
          &rdquo;
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setShowPatternHint((s) => !s)}
            className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-bold text-amber-800 border border-amber-200"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showPatternHint ? `Clue: ${current.missingPattern} (${current.phoneticHint})` : "Show Phonics Clue"}
          </button>
          <span className="rounded-xl bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-600">
            Rule: {current.difficultyNote}
          </span>
        </div>
      </div>

      {/* Input / Tile Builder */}
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={(e) => !checked && setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (checked) {
                  void handleNext();
                } else {
                  handleCheck();
                }
              }
            }}
            placeholder="Type the spelling here..."
            disabled={Boolean(checked)}
            autoFocus
            className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3.5 text-center font-display text-2xl font-extrabold tracking-widest text-slate-900 focus:border-amber-500 focus:outline-none disabled:bg-slate-50"
          />
          {!checked && typed.length > 0 && (
            <button
              type="button"
              onClick={clearInput}
              className="rounded-2xl border border-slate-200 p-3.5 text-slate-500 hover:bg-slate-100"
              title="Clear"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Letter Tiles helper for Classes 1-3 */}
        {content.allowTileUnscramble && !checked && (
          <div>
            <p className="mb-2 text-center text-xs font-bold text-slate-500">
              Or tap the letter tiles in order:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {scrambledTiles.map((char, idx) => {
                const used = usedTileIndices.includes(idx);
                return (
                  <button
                    key={`${idx}-${char}`}
                    type="button"
                    disabled={used}
                    onClick={() => handleTileTap(idx, char)}
                    className={`h-12 w-12 rounded-2xl border-2 font-display text-xl font-extrabold uppercase transition ${
                      used
                        ? "border-slate-100 bg-slate-100 text-slate-300"
                        : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 shadow-xs"
                    }`}
                  >
                    {char}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Checked Feedback */}
        {checked && (
          <div
            className={`rounded-2xl border p-4 ${
              checked.correct
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <div className="flex items-center gap-2 font-display text-base font-extrabold">
              {checked.correct ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Spot on! &ldquo;{checked.target}&rdquo; is spelled right!
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  Almost! The right spelling is:{" "}
                  <span className="underline tracking-wider">{checked.target}</span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs opacity-85">
              Phonics breakdown: <strong>{current.phoneticHint}</strong> · {current.difficultyNote}
            </p>
          </div>
        )}

        {saveError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
            {saveError}
          </p>
        )}

        <div className="flex justify-end">
          {!checked ? (
            <button
              type="button"
              onClick={handleCheck}
              disabled={!typed.trim()}
              className="rounded-2xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-amber-600 disabled:opacity-40 transition"
            >
              Check Spelling
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              <Sparkles className="h-4 w-4" />
              {index < content.words.length - 1
                ? "Next Word"
                : submitting
                ? "Saving Rewards..."
                : "Finish Spelling Quest"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
