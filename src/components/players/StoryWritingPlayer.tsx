"use client";

import { useEffect, useState } from "react";
import { Award, Check, Feather, Lightbulb, Sparkles, Volume2, Wand2 } from "lucide-react";
import { StoryWritingContent } from "@/lib/lesson-types";
import { StoryEvaluation } from "@/lib/ai/tutor";
import { speakText, stopSpeaking } from "@/lib/speech/browserSpeech";

interface Props {
  lessonId: string;
  classLevel: number;
  content: StoryWritingContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

export function StoryWritingPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const [title, setTitle] = useState(content.promptTitle);
  const [storyText, setStoryText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<StoryEvaluation | null>(null);
  const [error, setError] = useState("");
  const [startTime] = useState(() => Date.now());

  const wordCount = storyText.trim() ? storyText.trim().split(/\s+/).filter(Boolean).length : 0;

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  function insertSnippet(snippet: string) {
    setStoryText((prev) => (prev.trim() ? `${prev.trim()} ${snippet}` : snippet));
  }

  async function handleSubmitStory() {
    setError("");
    if (wordCount < 4) {
      setError("Write at least a short sentence before asking the AI Writing Coach!");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/ai/evaluate-story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId,
        title,
        content: storyText,
        durationSeconds: Math.round((Date.now() - startTime) / 1000),
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "Unable to review story.");
      return;
    }
    setEvaluation(data.evaluation);
  }

  return (
    <div className="space-y-6">
      {/* Prompt Scene Card */}
      <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50 to-orange-50 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-rose-600 shadow-xs">
              <Feather className="h-5 w-5" />
            </span>
            <h3 className="font-display text-xl font-extrabold text-rose-950">
              {content.promptTitle}
            </h3>
            <p className="max-w-2xl text-sm text-rose-900">{content.storyPrompt}</p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-2.5 text-center shadow-xs border border-rose-100">
            <p className="text-[11px] font-bold text-slate-500">Class {classLevel} Target</p>
            <p className="font-display text-base font-extrabold text-rose-700">
              {content.minWords}–{content.maxWords} words
            </p>
          </div>
        </div>

        {/* Word Bank */}
        <div className="mt-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
            Word Bank (tap to insert into your story):
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {content.wordBank.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  insertSnippet(w);
                  speakText(w, { rate: 0.9 });
                }}
                className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 transition"
              >
                + {w}
              </button>
            ))}
          </div>
        </div>

        {/* Sentence Starters */}
        {content.sentenceStarters.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
              Sentence Starters:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {content.sentenceStarters.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => insertSnippet(s)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white/90 px-3 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-amber-50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" /> {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Story Canvas */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
        <div>
          <label className="block text-xs font-bold text-slate-500">Story Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2.5 font-display text-lg font-extrabold text-slate-900 focus:border-rose-400 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-500">Your Story</label>
            <span
              className={`text-xs font-extrabold ${
                wordCount >= content.minWords ? "text-emerald-600" : "text-amber-600"
              }`}
            >
              {wordCount} / {content.minWords}+ words
            </span>
          </div>
          <textarea
            rows={7}
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            placeholder="Start writing your story here..."
            className="mt-1.5 w-full rounded-2xl border border-slate-200 p-4 text-base leading-relaxed text-slate-800 focus:border-rose-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs text-slate-500">
            {content.rubricTips.map((tip) => (
              <span key={tip} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                <Check className="h-3 w-3 text-emerald-600" /> {tip}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={!storyText.trim()}
              onClick={() => speakText(`${title}. ${storyText}`, { rate: 0.9 })}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Volume2 className="h-4 w-4" /> Read My Story Aloud
            </button>
            <button
              type="button"
              onClick={handleSubmitStory}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-rose-700 disabled:opacity-40"
            >
              <Wand2 className="h-4 w-4" />
              {submitting ? "AI Coach Reading..." : "Submit & Get AI Feedback"}
            </button>
          </div>
        </div>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}
      </div>

      {/* AI Story Coach Evaluation */}
      {evaluation && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-display text-xl font-extrabold text-emerald-950">
                AI Writing Coach Review
              </h4>
              <p className="mt-1 text-sm text-emerald-900">{evaluation.feedback}</p>
            </div>
            <div className="rounded-2xl bg-white px-5 py-2.5 text-center shadow-xs">
              <p className="text-[11px] font-bold text-slate-500">Story Score</p>
              <p className="font-display text-2xl font-extrabold text-emerald-600">
                {evaluation.aiScore}/100
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
                <Award className="h-4 w-4" /> Strengths
              </p>
              <ul className="mt-2 space-y-1 text-xs text-slate-700">
                {evaluation.strengths.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700">
                <Lightbulb className="h-4 w-4" /> Next Author Tip &amp; Power Words
              </p>
              <ul className="mt-2 space-y-1 text-xs text-slate-700">
                {evaluation.nextTips.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
              {evaluation.suggestedPowerWords.length > 0 && (
                <p className="mt-2 text-xs font-bold text-indigo-700">
                  Try Power Words next time: {evaluation.suggestedPowerWords.join(", ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onComplete({
                  score: evaluation.aiScore,
                  starsEarned: evaluation.starsEarned,
                  xpEarned: evaluation.xpEarned,
                  feedback: evaluation.feedback,
                });
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700"
            >
              <Sparkles className="h-4 w-4" /> Save Story to Storybook &amp; Claim Stars
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
