"use client";

import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Sparkles, Volume2 } from "lucide-react";
import { VocabularyContent } from "@/lib/lesson-types";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";
import { submitLessonAttempt } from "@/lib/submitLessonAttempt";

interface Props {
  lessonId: string;
  classLevel: number;
  content: VocabularyContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

export function VocabularyPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [heardSet, setHeardSet] = useState<Record<string, boolean>>({});
  const [quizMode, setQuizMode] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startTime] = useState(() => Date.now());

  const currentCard = content.cards[quizIndex];

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  function handleSpeakCard(word: string, sentence: string) {
    setHeardSet((prev) => ({ ...prev, [word]: true }));
    speakText(`${word}. ${sentence}`, { rate: 0.88 });
  }

  function handleAnswer(chosenWord: string) {
    if (selected) return;
    stopSpeaking();
    setSelected(chosenWord);
    if (chosenWord === currentCard.word) {
      setCorrectCount((c) => c + 1);
    }
  }

  async function handleNextQuiz() {
    stopSpeaking();
    if (quizIndex < content.cards.length - 1) {
      setQuizIndex((i) => i + 1);
      setSelected(null);
      return;
    }

    setSaving(true);
    setSaveError("");
    const score = Math.round((correctCount / content.cards.length) * 100);
    const feedback = `Word Explorer! You matched ${correctCount} out of ${content.cards.length} Class ${classLevel} vocabulary words.`;
    const saved = await submitLessonAttempt({
      lessonId,
      score,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      aiFeedback: feedback,
      details: { correctCount, total: content.cards.length },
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

  if (!quizMode) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
          <div>
            <h3 className="font-display text-lg font-extrabold text-indigo-950">
              {content.theme}
            </h3>
            <p className="text-xs text-indigo-700">
              Tap Listen on each Class {classLevel} word card, then play the Quick Match Quiz.
            </p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-indigo-700">
            {Object.keys(heardSet).length}/{content.cards.length} Heard
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {content.cards.map((card) => (
            <div
              key={card.word}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div>
                    <h4 className="font-display text-xl font-extrabold text-slate-900">
                      {card.word}
                    </h4>
                    <p className="text-xs font-semibold text-indigo-600">
                      {card.partOfSpeech} · /{card.pronunciation}/
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSpeakCard(card.word, card.exampleSentence)}
                  className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700 hover:bg-indigo-100"
                  title="Listen to word and sentence"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm font-medium text-slate-700">{card.meaning}</p>
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs italic text-slate-600">
                &ldquo;{card.exampleSentence}&rdquo;
              </p>
              <p className="text-[11px] font-bold text-slate-500">{card.synonymOrRhyming}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setQuizMode(true);
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700"
          >
            <Sparkles className="h-4 w-4" /> Start Quick Meaning Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-3xl border border-indigo-200 bg-white p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs font-bold text-indigo-700">
        <span>
          Vocabulary Match {quizIndex + 1} of {content.cards.length}
        </span>
        <span>Class {classLevel}</span>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Which word means:
        </p>
        <h3 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
          &ldquo;{currentCard.meaning}&rdquo;
        </h3>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {content.cards.map((opt) => (
          <button
            key={opt.word}
            type="button"
            disabled={Boolean(selected)}
            onClick={() => handleAnswer(opt.word)}
            className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-display text-lg font-extrabold transition ${
              selected && opt.word === currentCard.word
                ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                : selected && opt.word === selected
                ? "border-rose-400 bg-rose-50 text-rose-900"
                : "border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50"
            }`}
          >
            <span>{opt.word}</span>
          </button>
        ))}
      </div>

      {saveError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
          {saveError}
        </p>
      )}

      {selected && (
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
          <span className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            {currentCard.word}: {currentCard.exampleSentence}
          </span>
          <button
            type="button"
            onClick={handleNextQuiz}
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700"
          >
            {quizIndex < content.cards.length - 1 ? "Next" : saving ? "Saving..." : "Finish"}
          </button>
        </div>
      )}
    </div>
  );
}
