export interface LessonAttemptPayload {
  lessonId: string;
  score: number;
  durationSeconds: number;
  transcript?: string;
  aiFeedback: string;
  missedWords?: Array<{ word: string; exampleSentence?: string }>;
  masteredWords?: string[];
  details?: Record<string, unknown>;
}

export type LessonAttemptSaveResult =
  | { ok: true; starsEarned: number; xpEarned: number; isReplay: boolean }
  | { ok: false; error: string };

/** Persists a student lesson attempt immediately and returns verified rewards or an error. */
export async function submitLessonAttempt(
  payload: LessonAttemptPayload
): Promise<LessonAttemptSaveResult> {
  try {
    const res = await fetch("/api/lessons/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error:
          typeof data.error === "string"
            ? data.error
            : "Unable to save lesson progress. Please try again.",
      };
    }
    return {
      ok: true,
      starsEarned: Number(data.starsEarned ?? 0),
      xpEarned: Number(data.xpEarned ?? 0),
      isReplay: Boolean(data.isReplay),
    };
  } catch {
    return {
      ok: false,
      error: "Network error while saving progress. Please try again.",
    };
  }
}
