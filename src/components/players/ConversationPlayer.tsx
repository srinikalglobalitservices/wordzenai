"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Lightbulb, Mic, MicOff, Send, Sparkles, Volume2 } from "lucide-react";
import { ConversationContent } from "@/lib/lesson-types";
import {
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
  content: ConversationContent;
  onComplete: (result: {
    score: number;
    starsEarned: number;
    xpEarned: number;
    feedback: string;
  }) => void;
}

interface ChatMsg {
  speaker: "ai" | "student";
  text: string;
  tip?: string;
}

export function ConversationPlayer({ lessonId, classLevel, content, onComplete }: Props) {
  const firstStep = content.dialogueGuide[0];
  const [messages, setMessages] = useState<ChatMsg[]>([
    { speaker: "ai", text: firstStep.aiLine },
  ]);
  const [hints, setHints] = useState<string[]>(firstStep.hintChips);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [latestScore, setLatestScore] = useState(85);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startTime] = useState(() => Date.now());
  const recognizerRef = useRef<SpeechRecognizerHandle | null>(null);

  function speakAiLine(line: string) {
    setIsSpeaking(true);
    speakText(line, {
      rate: 0.92,
      onEnd: () => setIsSpeaking(false),
    });
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      speakAiLine(firstStep.aiLine);
    }, 150);
    return () => {
      clearTimeout(timer);
      stopSpeaking();
      recognizerRef.current?.stop();
    };
  }, [firstStep.aiLine]);

  function toggleMic() {
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
      return;
    }
    stopSpeaking();
    setIsSpeaking(false);
    const handle = startSpeechRecognition({
      continuous: false,
      onTranscript: (text) => setInput(text),
      onEnd: () => setIsListening(false),
      onError: () => setIsListening(false),
    });
    if (handle) {
      recognizerRef.current = handle;
      setIsListening(true);
    }
  }

  async function sendUtterance(utteranceText?: string) {
    const text = (utteranceText ?? input).trim();
    if (!text || thinking || isComplete) return;

    const updatedHistory: ChatMsg[] = [...messages, { speaker: "student", text }];
    setMessages(updatedHistory);
    setInput("");
    setThinking(true);

    const res = await fetch("/api/ai/conversation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId,
        studentUtterance: text,
        history: updatedHistory.map((m) => ({ speaker: m.speaker, text: m.text })),
      }),
    });
    const reply = await res.json();
    setThinking(false);

    setMessages((prev) => [
      ...prev,
      { speaker: "ai", text: reply.aiMessage, tip: reply.gentleTip },
    ]);
    setHints(reply.nextHints || []);
    setLatestScore(reply.scoreSoFar || 88);
    setIsComplete(Boolean(reply.isComplete));
    speakAiLine(reply.aiMessage);
  }

  async function finishConversation() {
    setSaving(true);
    setSaveError("");
    const studentLines = messages
      .filter((m) => m.speaker === "student")
      .map((m) => m.text)
      .join(" | ");
    const feedback = `Great Class ${classLevel} speaking session in "${content.scenarioTitle}"! You completed ${content.maxTurns} natural English turns.`;

    const saved = await submitLessonAttempt({
      lessonId,
      score: latestScore,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      transcript: studentLines,
      aiFeedback: feedback,
      details: { turns: messages.length },
    });
    setSaving(false);
    if (!saved.ok) {
      setSaveError(saved.error);
      return;
    }
    stopSpeaking();
    recognizerRef.current?.stop();
    onComplete({
      score: latestScore,
      starsEarned: saved.starsEarned,
      xpEarned: saved.xpEarned,
      feedback,
    });
  }

  const studentTurns = messages.filter((m) => m.speaker === "student").length;
  const lastAiLine = [...messages].reverse().find((m) => m.speaker === "ai")?.text || firstStep.aiLine;

  const buddyMood: BuddyMood = isComplete
    ? "happy"
    : isListening
    ? "listening"
    : isSpeaking
    ? "speaking"
    : "idle";

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-xs">
            <Bot className="h-6 w-6" />
          </span>
          <div>
            <h3 className="font-display text-lg font-extrabold text-emerald-950">
              Speak with {content.aiPersona} &amp; 3D Zeni Buddy
            </h3>
            <p className="text-xs text-emerald-700">
              Setting: {content.setting} · Turn {Math.min(studentTurns + 1, content.maxTurns)} of{" "}
              {content.maxTurns}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-800 border border-emerald-200">
          Class {classLevel} Speaking Buddy
        </span>
      </div>

      {/* 2-Column Stage: Left = 3D Speaking Mascot, Right = Interactive Chat */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: 3D Cartoon AI Buddy Stage */}
        <div className="flex flex-col items-center justify-center rounded-3xl border border-sky-200 bg-gradient-to-b from-sky-100/80 via-white to-indigo-50/70 p-6 shadow-sm lg:col-span-5">
          <Buddy3D
            mood={buddyMood}
            size="lg"
            personaName={`${content.aiPersona} · Tap to Replay`}
            speechBubble={
              isListening
                ? "I'm listening. Speak clearly..."
                : thinking
                ? "Thinking of a reply..."
                : isSpeaking
                ? "Listen carefully..."
                : lastAiLine.length > 90
                ? `${lastAiLine.slice(0, 88)}...`
                : lastAiLine
            }
            onTapSpeak={() => speakAiLine(lastAiLine)}
          />
          <p className="mt-3 text-center text-[11px] font-bold text-slate-500">
            {isListening
              ? "Green headphones active — speak now!"
              : "Tap your 3D AI friend anytime to hear the line again"}
          </p>
        </div>

        {/* Right: Chat Thread & Mic/Hints */}
        <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
          <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 h-[320px] overflow-y-auto shadow-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.speaker === "student" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${
                    msg.speaker === "student"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-sky-50 text-slate-900 border border-sky-100"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <p className="leading-relaxed">{msg.text}</p>
                    {msg.speaker === "ai" && (
                      <button
                        type="button"
                        onClick={() => speakAiLine(msg.text)}
                        className="mt-0.5 shrink-0 rounded-lg p-1 text-sky-600 hover:bg-white"
                        title="Hear again"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                {msg.tip && (
                  <span className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 border border-amber-200">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0" /> {msg.tip}
                  </span>
                )}
              </div>
            ))}
            {thinking && (
              <div className="text-xs font-bold text-sky-600 animate-pulse">
                {content.aiPersona} is replying...
              </div>
            )}
          </div>

          {/* Hint Chips */}
          {!isComplete && hints.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="mb-2 text-xs font-bold text-slate-500">
                Tap a starter phrase or speak your own sentence:
              </p>
              <div className="flex flex-wrap gap-2">
                {hints.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setInput(h)}
                    className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                  >
                    &ldquo;{h}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input / Mic Controls or Complete */}
          {!isComplete ? (
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs">
              <button
                type="button"
                onClick={toggleMic}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                  isListening
                    ? "bg-rose-600 text-white animate-pulse"
                    : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                }`}
                title="Speak with microphone"
              >
                {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendUtterance();
                }}
                placeholder="Speak with the green mic or type your reply..."
                className="w-full px-2 py-2 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => sendUtterance()}
                disabled={!input.trim() || thinking}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                <Send className="h-4 w-4" /> Reply
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
              <div>
                <p className="font-display text-lg font-extrabold text-emerald-950">
                  Conversation Complete
                </p>
                <p className="text-xs text-emerald-800">
                  Speaking Confidence Score: <strong>{latestScore}%</strong>
                </p>
              </div>
              {saveError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {saveError}
                </p>
              )}
              <button
                type="button"
                onClick={finishConversation}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700"
              >
                <Sparkles className="h-4 w-4" />
                {saving ? "Saving..." : "Save Points & Finish"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
