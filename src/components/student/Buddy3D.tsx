"use client";

import { Volume2 } from "lucide-react";

export type BuddyMood = "idle" | "speaking" | "listening" | "happy";

interface Buddy3DProps {
  mood?: BuddyMood;
  size?: "sm" | "md" | "lg";
  speechBubble?: string;
  personaName?: string;
  darkBackdrop?: boolean;
  onTapSpeak?: () => void;
}

export function Buddy3D({
  mood = "idle",
  size = "lg",
  speechBubble,
  personaName = "Zeni AI Buddy",
  darkBackdrop = false,
  onTapSpeak,
}: Buddy3DProps) {
  const scaleClass =
    size === "sm" ? "scale-75" : size === "md" ? "scale-90" : "scale-100";

  return (
    <div className="flex flex-col items-center select-none">
      {/* Speech Bubble */}
      {speechBubble && (
        <div className="relative mb-3 max-w-[230px] rounded-2xl border-2 border-sky-200 bg-white px-3.5 py-2 text-center text-xs font-bold text-slate-800 shadow-md">
          {speechBubble}
          <div className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-sky-200 bg-white" />
        </div>
      )}

      {/* 3D Floating Stage */}
      <button
        type="button"
        onClick={onTapSpeak}
        title={onTapSpeak ? "Tap Zeni to hear me speak!" : personaName}
        className={`group relative flex flex-col items-center focus:outline-none ${scaleClass} ${
          onTapSpeak ? "cursor-pointer" : "cursor-default"
        }`}
      >
        {/* Speaking / Listening Glow Aura */}
        {(mood === "speaking" || mood === "listening") && (
          <div
            className={`absolute inset-2 rounded-full blur-xl transition-opacity ${
              mood === "speaking"
                ? "bg-sky-400/50 animate-pulse"
                : "bg-emerald-400/55 animate-pulse"
            }`}
          />
        )}

        {/* 3D Animated Robot-Cat Character */}
        <div className="relative animate-float-3d flex flex-col items-center">
          {/* Top Antenna / Star Bobble */}
          <div className="relative z-10 flex flex-col items-center -mb-2">
            <div
              className="h-4 w-4 rounded-full border border-amber-300 shadow-md"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #fef08a, #f59e0b 75%, #b45309)",
              }}
            />
            <div className="h-2.5 w-1.5 rounded-full bg-slate-300" />
          </div>

          {/* Side 3D Ears / Headphones */}
          <div className="relative flex items-center justify-center">
            <div
              className={`-mr-3 h-10 w-6 rounded-l-full border-2 border-sky-300 shadow-md transition-transform ${
                mood === "listening" ? "scale-110 bg-emerald-400" : ""
              }`}
              style={{
                background:
                  mood === "listening"
                    ? "radial-gradient(circle at 30% 30%, #6ee7b7, #10b981)"
                    : "radial-gradient(circle at 30% 30%, #7dd3fc, #0284c7)",
              }}
            />

            {/* Main 3D Glossy Round Head */}
            <div
              className="relative z-10 flex h-32 w-36 flex-col items-center justify-center rounded-[48%] border-2 border-sky-300/80 shadow-xl"
              style={{
                background:
                  "radial-gradient(circle at 32% 22%, #7dd3fc 0%, #38bdf8 38%, #0284c7 82%, #0369a1 100%)",
                boxShadow:
                  "inset 0 8px 14px rgba(255,255,255,0.65), inset 0 -10px 16px rgba(3,105,161,0.55), 0 14px 24px -6px rgba(2,132,199,0.45)",
              }}
            >
              {/* Glossy Specular Shine */}
              <div className="absolute left-5 top-3 h-5 w-11 -rotate-12 rounded-full bg-white/45 blur-[1px]" />

              {/* White Inner Face Plate (Classic friendly round mascot look) */}
              <div
                className="relative mt-4 flex h-24 w-28 flex-col items-center justify-center rounded-[46%] border border-sky-100"
                style={{
                  background:
                    "radial-gradient(circle at 40% 25%, #ffffff 0%, #f1f5f9 75%, #e2e8f0 100%)",
                  boxShadow: "inset 0 3px 8px rgba(148,163,184,0.28)",
                }}
              >
                {/* Eyes */}
                <div className="flex items-center gap-3.5 animate-blink-eyes">
                  <div className="relative flex h-6 w-5 items-center justify-center rounded-full bg-slate-900 shadow-inner">
                    <div className="absolute left-1 top-1 h-2 w-2 rounded-full bg-white" />
                    <div className="absolute bottom-1 right-1 h-1 w-1 rounded-full bg-sky-200" />
                  </div>
                  <div className="relative flex h-6 w-5 items-center justify-center rounded-full bg-slate-900 shadow-inner">
                    <div className="absolute left-1 top-1 h-2 w-2 rounded-full bg-white" />
                    <div className="absolute bottom-1 right-1 h-1 w-1 rounded-full bg-sky-200" />
                  </div>
                </div>

                {/* Cute Red 3D Nose + Rosy Cheeks */}
                <div className="relative mt-0.5 flex items-center justify-center gap-6">
                  <div className="h-2.5 w-3.5 rounded-full bg-rose-300/65 blur-[0.5px]" />
                  <div
                    className="h-3.5 w-3.5 rounded-full shadow-xs"
                    style={{
                      background: "radial-gradient(circle at 30% 30%, #fda4af, #e11d48)",
                    }}
                  />
                  <div className="h-2.5 w-3.5 rounded-full bg-rose-300/65 blur-[0.5px]" />
                </div>

                {/* Animated Mouth */}
                <div className="mt-1.5 flex h-5 items-center justify-center">
                  {mood === "speaking" ? (
                    <div
                      className="h-4 w-7 rounded-b-full rounded-t-md bg-rose-500 animate-talk-mouth border border-rose-700"
                      style={{
                        boxShadow: "inset 0 -3px 0 #fda4af",
                      }}
                    />
                  ) : mood === "happy" ? (
                    <div className="h-3.5 w-8 rounded-b-full border-b-4 border-rose-500 bg-rose-400/90" />
                  ) : mood === "listening" ? (
                    <div className="h-3 w-3 rounded-full bg-emerald-500 animate-ping" />
                  ) : (
                    <div className="h-2.5 w-7 rounded-b-full border-b-[3px] border-slate-700" />
                  )}
                </div>
              </div>
            </div>

            <div
              className={`-ml-3 h-10 w-6 rounded-r-full border-2 border-sky-300 shadow-md transition-transform ${
                mood === "listening" ? "scale-110" : ""
              }`}
              style={{
                background:
                  mood === "listening"
                    ? "radial-gradient(circle at 30% 30%, #6ee7b7, #10b981)"
                    : "radial-gradient(circle at 30% 30%, #7dd3fc, #0284c7)",
              }}
            />
          </div>

          {/* 3D Torso & Golden Bell Collar */}
          <div className="relative -mt-3 flex flex-col items-center">
            {/* Red Collar + Golden 3D Bell */}
            <div className="relative z-20 flex h-3 w-20 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 shadow-sm">
              <div
                className="mt-2 h-5 w-5 rounded-full border border-amber-600 shadow-md"
                style={{
                  background: "radial-gradient(circle at 30% 25%, #fef08a, #f59e0b 75%, #b45309)",
                }}
              />
            </div>

            {/* Round 3D Body + Pocket */}
            <div
              className="relative -mt-1.5 flex h-16 w-24 items-end justify-center rounded-b-[45%] rounded-t-[30%] border-2 border-sky-300/80 pb-2 shadow-lg"
              style={{
                background:
                  "radial-gradient(circle at 35% 25%, #38bdf8 0%, #0284c7 75%, #0369a1 100%)",
                boxShadow:
                  "inset 0 4px 10px rgba(255,255,255,0.45), inset 0 -6px 10px rgba(3,105,161,0.5)",
              }}
            >
              {/* White Magic Belly Pocket */}
              <div className="h-8 w-14 rounded-b-full rounded-t-md border border-sky-100 bg-white/95 shadow-inner flex items-center justify-center">
                <span className="text-[10px] font-extrabold text-sky-600">AI</span>
              </div>

              {/* Left & Right 3D Waving Hands */}
              <div
                className="absolute -left-4 top-2 h-6 w-6 rounded-full border border-slate-200 bg-white shadow-md transition-transform group-hover:-rotate-12"
                style={{
                  background: "radial-gradient(circle at 30% 30%, #ffffff, #cbd5e1)",
                }}
              />
              <div
                className={`absolute -right-4 top-1 h-6 w-6 rounded-full border border-slate-200 bg-white shadow-md transition-transform ${
                  mood === "speaking" || mood === "happy" ? "-translate-y-2 rotate-12" : "group-hover:translate-y-[-4px]"
                }`}
                style={{
                  background: "radial-gradient(circle at 30% 30%, #ffffff, #cbd5e1)",
                }}
              />
            </div>
          </div>
        </div>

        {/* 3D Ground Shadow */}
        <div
          className={`mt-2 h-3.5 w-24 rounded-full blur-[2px] animate-shadow-3d ${
            darkBackdrop ? "bg-cyan-400/35" : "bg-slate-900/25"
          }`}
        />

        {onTapSpeak && personaName && (
          <span
            className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-extrabold transition ${
              darkBackdrop
                ? "bg-amber-400/20 text-amber-200 border border-amber-300/40 group-hover:bg-amber-400/30"
                : "bg-sky-100 text-sky-800 group-hover:bg-sky-200"
            }`}
          >
            <Volume2 className="h-3 w-3" /> {personaName}
          </span>
        )}
      </button>
    </div>
  );
}
