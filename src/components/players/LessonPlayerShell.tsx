"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Award, Crown, Star, Trophy } from "lucide-react";
import { TOPICS, TopicType } from "@/lib/constants";
import { getMonthInfoForWeek } from "@/lib/levels";
import { stopSpeaking } from "@/lib/speech/browserSpeech";
import {
  ComprehensionContent,
  ConversationContent,
  FillBlanksContent,
  GrammarContent,
  ReadingContent,
  RepeatSpeakContent,
  SpellingContent,
  StoryWritingContent,
  VocabularyContent,
} from "@/lib/lesson-types";
import { SpellingPlayer } from "./SpellingPlayer";
import { RepeatSpeakPlayer } from "./RepeatSpeakPlayer";
import { ReadingPlayer } from "./ReadingPlayer";
import { ConversationPlayer } from "./ConversationPlayer";
import { FillBlanksPlayer } from "./FillBlanksPlayer";
import { StoryWritingPlayer } from "./StoryWritingPlayer";
import { VocabularyPlayer } from "./VocabularyPlayer";
import { GrammarPlayer } from "./GrammarPlayer";
import { ComprehensionPlayer } from "./ComprehensionPlayer";

interface LessonPlayerShellProps {
  lesson: {
    id: string;
    title: string;
    subtitle: string;
    topicType: TopicType;
    classLevel: number;
    xpReward: number;
    contentJson: string;
    unitTitle: string;
    weekNumber: number;
  };
  levelContext?: {
    levelNumber: number;
    levelTitle: string;
    taskIndex: number;
    totalTasks: number;
    nextTaskId: string | null;
    nextTaskTitle: string | null;
  };
}

export function LessonPlayerShell({ lesson, levelContext }: LessonPlayerShellProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState<{
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  } | null>(null);

  const topic = TOPICS[lesson.topicType];
  const parsed = JSON.parse(lesson.contentJson);
  const isFinalTaskInLevel = levelContext && !levelContext.nextTaskId;

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  function navigateToStudentPortal() {
    stopSpeaking();
    router.push("/student");
    router.refresh();
  }

  function handleTaskComplete(result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) {
    stopSpeaking();
    setCompleted(result);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Duolingo-style Level Task Progress Bar */}
      {levelContext && (
        <div className="mb-5 rounded-2xl border border-emerald-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
            <span className="inline-flex items-center gap-1.5 text-emerald-700">
              <Crown className="h-4 w-4 text-amber-500" />
              Level {levelContext.levelNumber}: {levelContext.levelTitle}
            </span>
            <span>
              Task {levelContext.taskIndex} of {levelContext.totalTasks}
            </span>
          </div>
          <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${levelContext.totalTasks}, minmax(0, 1fr))` }}>
            {Array.from({ length: levelContext.totalTasks }, (_, idx) => {
              const stepNum = idx + 1;
              const done = stepNum < levelContext.taskIndex || (stepNum === levelContext.taskIndex && Boolean(completed));
              const active = stepNum === levelContext.taskIndex && !completed;
              return (
                <div
                  key={stepNum}
                  className={`h-2.5 rounded-full transition-all ${
                    done ? "bg-emerald-500" : active ? "bg-amber-400 animate-pulse" : "bg-slate-200"
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={navigateToStudentPortal}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Level Path
        </button>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-extrabold ${topic.bgSoftClass} ${topic.colorClass} ${topic.borderClass}`}
          >
            {topic.label}
          </span>
          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-extrabold text-white">
            Class {lesson.classLevel} · Month {getMonthInfoForWeek(lesson.weekNumber).monthNumber} · Week {lesson.weekNumber}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          {lesson.unitTitle}
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{lesson.subtitle}</p>
      </div>

      {completed ? (
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600">
            {isFinalTaskInLevel ? <Crown className="h-9 w-9" /> : <Trophy className="h-9 w-9" />}
          </div>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-slate-900">
            {isFinalTaskInLevel
              ? `Level ${levelContext.levelNumber} Complete`
              : levelContext
              ? `Task ${levelContext.taskIndex} Completed`
              : "Task Completed"}
          </h2>
          {isFinalTaskInLevel && (
            <p className="mt-1 text-sm font-extrabold text-emerald-700">
              You finished every task in Level {levelContext.levelNumber} and unlocked Level{" "}
              {levelContext.levelNumber + 1}!
            </p>
          )}
          <p className="mt-2 max-w-lg mx-auto text-sm text-slate-700">{completed.feedback}</p>

          <div className="mt-6 flex justify-center gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3">
              <p className="text-xs font-bold text-slate-500">Score</p>
              <p className="font-display text-2xl font-extrabold text-emerald-600">
                {completed.score}%
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3">
              <p className="text-xs font-bold text-slate-500">Gold Stars</p>
              <div className="mt-1 flex items-center justify-center gap-1">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`h-6 w-6 ${
                      n <= completed.starsEarned
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3">
              <p className="text-xs font-bold text-slate-500">Points Earned</p>
              <p className="font-display text-2xl font-extrabold text-indigo-600">
                +{completed.xpEarned} Points
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {levelContext?.nextTaskId ? (
              <Link
                href={`/student/lesson/${levelContext.nextTaskId}?level=${levelContext.levelNumber}`}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700"
              >
                Next Task ({levelContext.taskIndex + 1}/{levelContext.totalTasks}):{" "}
                {levelContext.nextTaskTitle} <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={navigateToStudentPortal}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700"
              >
                <Award className="h-4 w-4" /> Back to My Level Map
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setCompleted(null);
                router.refresh();
              }}
              className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
            >
              Replay Task
            </button>
          </div>
        </div>
      ) : (
        <>
          {lesson.topicType === "SPELLING" && (
            <SpellingPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as SpellingContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "REPEAT_SPEAK" && (
            <RepeatSpeakPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as RepeatSpeakContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "READING" && (
            <ReadingPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as ReadingContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "CONVERSATION" && (
            <ConversationPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as ConversationContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "FILL_BLANKS" && (
            <FillBlanksPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as FillBlanksContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "STORY_WRITING" && (
            <StoryWritingPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as StoryWritingContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "VOCABULARY" && (
            <VocabularyPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as VocabularyContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "GRAMMAR" && (
            <GrammarPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as GrammarContent}
              onComplete={handleTaskComplete}
            />
          )}
          {lesson.topicType === "COMPREHENSION" && (
            <ComprehensionPlayer
              lessonId={lesson.id}
              classLevel={lesson.classLevel}
              content={parsed as ComprehensionContent}
              onComplete={handleTaskComplete}
            />
          )}
        </>
      )}
    </div>
  );
}
