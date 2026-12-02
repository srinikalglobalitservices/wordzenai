import { ConversationContent, StoryWritingContent } from "@/lib/lesson-types";

export interface WordAlignmentItem {
  target: string;
  spoken: string | null;
  status: "matched" | "missed";
}

export interface ReadingEvaluation {
  accuracyPercent: number;
  estimatedWpm: number;
  starsEarned: number;
  xpEarned: number;
  missedWords: string[];
  alignment: WordAlignmentItem[];
  feedback: string;
}

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9']/g, "");
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function evaluateReading(
  targetText: string,
  spokenText: string,
  durationSeconds: number,
  classLevel: number
): ReadingEvaluation {
  const targetTokens = targetText.trim().split(/\s+/).filter(Boolean);
  const spokenTokens = spokenText.trim().split(/\s+/).filter(Boolean).map(normalizeWord);

  const alignment: WordAlignmentItem[] = [];
  const missedWords: string[] = [];
  let spokenCursor = 0;
  let matchedCount = 0;

  for (const rawTarget of targetTokens) {
    const cleanTarget = normalizeWord(rawTarget);
    if (!cleanTarget) continue;

    let foundIndex = -1;
    const lookAheadLimit = Math.min(spokenTokens.length, spokenCursor + 4);
    for (let i = spokenCursor; i < lookAheadLimit; i++) {
      const candidate = spokenTokens[i];
      if (!candidate) continue;
      const maxTolerance = cleanTarget.length >= 6 ? 2 : cleanTarget.length >= 4 ? 1 : 0;
      if (candidate === cleanTarget || editDistance(candidate, cleanTarget) <= maxTolerance) {
        foundIndex = i;
        break;
      }
    }

    if (foundIndex !== -1) {
      alignment.push({ target: rawTarget, spoken: spokenTokens[foundIndex], status: "matched" });
      spokenCursor = foundIndex + 1;
      matchedCount++;
    } else {
      alignment.push({ target: rawTarget, spoken: null, status: "missed" });
      missedWords.push(rawTarget.replace(/[^a-zA-Z0-9']/g, ""));
    }
  }

  const totalTarget = Math.max(1, alignment.length);
  const accuracyPercent = Math.round((matchedCount / totalTarget) * 100);
  const minutes = Math.max(0.15, durationSeconds / 60);
  const estimatedWpm = Math.round(spokenTokens.length / minutes);

  const starsEarned = accuracyPercent >= 88 ? 3 : accuracyPercent >= 65 ? 2 : accuracyPercent >= 35 ? 1 : 1;
  const xpEarned = Math.max(15, Math.round(accuracyPercent * 0.4) + classLevel * 5);

  let feedback = "";
  if (accuracyPercent >= 90) {
    feedback = `Wonderful reading! You read clearly at ${estimatedWpm} words per minute with ${accuracyPercent}% accuracy.`;
  } else if (accuracyPercent >= 70) {
    feedback = `Great effort! You matched ${matchedCount} out of ${totalTarget} words. Tap the highlighted words to hear them and try reading smoothly again!`;
  } else {
    feedback = `Nice try! Take your time and read word-by-word along with the speaker button. Practice saying: ${missedWords.slice(0, 3).join(", ") || "each sentence slowly"}.`;
  }

  return {
    accuracyPercent,
    estimatedWpm,
    starsEarned,
    xpEarned,
    missedWords: Array.from(new Set(missedWords.filter(Boolean))),
    alignment,
    feedback,
  };
}

export interface StoryEvaluation {
  aiScore: number;
  wordCount: number;
  starsEarned: number;
  xpEarned: number;
  feedback: string;
  strengths: string[];
  nextTips: string[];
  powerWordsUsed: string[];
  suggestedPowerWords: string[];
}

export async function evaluateStoryWithAI(
  title: string,
  content: string,
  config: StoryWritingContent,
  classLevel: number
): Promise<StoryEvaluation> {
  const trimmed = content.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const lowerContent = trimmed.toLowerCase();
  const powerWordsUsed = [
    ...config.wordBank.filter((w) => lowerContent.includes(w.toLowerCase())),
    ...config.powerWordSuggestions.filter((w) => lowerContent.includes(w.toLowerCase())),
  ];

  // Try optional live Gemini API if configured
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const prompt = `You are a warm, encouraging English teacher for a Class ${classLevel} child (age ${classLevel + 5}-${classLevel + 6}).
Story prompt: "${config.storyPrompt}"
Target word count: ${config.minWords}-${config.maxWords} words.
Child's Title: "${title}"
Child's Story: "${trimmed}"
Respond ONLY with valid JSON: {"aiScore": number (60-100), "feedback": string (2 encouraging sentences), "strengths": string[] (2 items), "nextTips": string[] (1-2 age-appropriate tips), "suggestedPowerWords": string[] (3 vivid words for Class ${classLevel})}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          const score = Math.min(100, Math.max(55, Number(parsed.aiScore) || 82));
          return {
            aiScore: score,
            wordCount,
            starsEarned: score >= 85 ? 3 : score >= 70 ? 2 : 1,
            xpEarned: Math.round(score * 0.5) + classLevel * 6,
            feedback: String(parsed.feedback || "Lovely story!"),
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : ["Great imagination!"],
            nextTips: Array.isArray(parsed.nextTips) ? parsed.nextTips.slice(0, 2) : ["Check your capital letters and full stops."],
            powerWordsUsed: Array.from(new Set(powerWordsUsed)),
            suggestedPowerWords: Array.isArray(parsed.suggestedPowerWords)
              ? parsed.suggestedPowerWords.slice(0, 3)
              : config.powerWordSuggestions.slice(0, 3),
          };
        }
      }
    } catch {
      // Fallback cleanly to deterministic AI evaluator below
    }
  }

  // Built-in Smart Local Story Evaluator
  const sentences = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const startsWithCapital = /^[A-Z]/.test(trimmed);
  const endsWithPunctuation = /[.!?]$/.test(trimmed);
  const lengthRatio = Math.min(1, wordCount / Math.max(1, config.minWords));

  let score = 52 + Math.round(lengthRatio * 28);
  if (startsWithCapital) score += 6;
  if (endsWithPunctuation) score += 6;
  if (sentences.length >= (classLevel <= 2 ? 2 : 3)) score += 4;
  if (powerWordsUsed.length >= 2) score += 4;
  score = Math.min(98, Math.max(50, score));

  const strengths: string[] = [];
  if (wordCount >= config.minWords) {
    strengths.push(`You wrote ${wordCount} words — right on target for Class ${classLevel}!`);
  } else {
    strengths.push(`Great start with ${wordCount} words and clear ideas!`);
  }
  if (powerWordsUsed.length > 0) {
    strengths.push(`Awesome use of story words: ${powerWordsUsed.slice(0, 3).join(", ")}.`);
  } else if (startsWithCapital && endsWithPunctuation) {
    strengths.push("Nice job starting with a capital letter and ending with punctuation.");
  }

  const nextTips: string[] = [];
  if (wordCount < config.minWords) {
    nextTips.push(`Try adding ${config.minWords - wordCount} more words to tell what happened next.`);
  }
  if (!endsWithPunctuation) {
    nextTips.push("Remember to finish your last sentence with a full stop (.) or exclamation mark (!).");
  }
  if (!startsWithCapital) {
    nextTips.push("Start your first word with a BIG capital letter.");
  }
  if (nextTips.length === 0) {
    nextTips.push(
      classLevel >= 4
        ? "Try adding one describing word (adjective) or dialogue line to make your characters shine!"
        : "Read your story aloud to hear how smoothly your sentences sound!"
    );
  }

  const starsEarned = score >= 85 ? 3 : score >= 70 ? 2 : 1;
  const feedback =
    score >= 85
      ? `Bravo, author! "${title || "Your Story"}" is imaginative, well-structured, and fun to read aloud.`
      : `Good writing! You expressed your ideas clearly. Check the quick tip below to boost your Class ${classLevel} story even higher!`;

  return {
    aiScore: score,
    wordCount,
    starsEarned,
    xpEarned: Math.round(score * 0.5) + classLevel * 6,
    feedback,
    strengths,
    nextTips,
    powerWordsUsed: Array.from(new Set(powerWordsUsed)),
    suggestedPowerWords: config.powerWordSuggestions
      .filter((w) => !powerWordsUsed.includes(w))
      .slice(0, 3),
  };
}

export interface ConversationReply {
  aiMessage: string;
  gentleTip: string;
  nextHints: string[];
  turnNumber: number;
  isComplete: boolean;
  scoreSoFar: number;
}

export async function generateConversationReply(
  scenario: ConversationContent,
  history: Array<{ speaker: "ai" | "student"; text: string }>,
  studentUtterance: string,
  classLevel: number
): Promise<ConversationReply> {
  const studentTurnCount = history.filter((h) => h.speaker === "student").length + 1;
  const isComplete = studentTurnCount >= scenario.maxTurns;
  const cleanText = studentUtterance.trim();

  // Gentle grammar/speaking check
  let gentleTip = "";
  if (cleanText.split(/\s+/).length <= 2 && classLevel >= 3) {
    gentleTip = "Tip: Try answering in a full sentence! That builds strong speaking confidence.";
  } else if (/^i is\b/i.test(cleanText)) {
    gentleTip = 'Friendly tip: Say "I am..." instead of "I is..."!';
  } else if (/\bi likes\b/i.test(cleanText)) {
    gentleTip = 'Friendly tip: Say "I like..." (without the "s").';
  } else if (!/^[A-Z]/.test(cleanText) && cleanText.length > 0) {
    gentleTip = "Great speaking! Keep your voice clear and steady.";
  } else {
    gentleTip = "Nice full sentence! Your spoken English sounds natural.";
  }

  const guideIndex = Math.min(studentTurnCount, scenario.dialogueGuide.length - 1);
  const nextGuide = scenario.dialogueGuide[guideIndex];

  // Try optional live Gemini API if configured
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const prompt = `You are ${scenario.aiPersona} (${scenario.aiEmoji}) talking with a Class ${classLevel} child learning English.
Scenario: ${scenario.scenarioTitle} (${scenario.setting}).
Conversation so far: ${JSON.stringify(history.slice(-6))}
Child just said: "${cleanText}"
Turn ${studentTurnCount} of ${scenario.maxTurns}. ${isComplete ? "Wrap up warmly and praise them." : "Ask one simple, encouraging follow-up question."}
Respond ONLY in JSON: {"aiMessage": string (max 2 short kid-friendly sentences), "gentleTip": string (1 encouraging speaking tip), "nextHints": string[] (2-3 simple reply starter chips)}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return {
            aiMessage: String(parsed.aiMessage || nextGuide.aiLine),
            gentleTip: String(parsed.gentleTip || gentleTip),
            nextHints: Array.isArray(parsed.nextHints) ? parsed.nextHints.slice(0, 3) : nextGuide.hintChips,
            turnNumber: studentTurnCount,
            isComplete,
            scoreSoFar: Math.min(98, 72 + studentTurnCount * 6),
          };
        }
      }
    } catch {
      // Fallback cleanly to guided AI buddy below
    }
  }

  // Smart Local Conversational Buddy
  const echoSnippet = cleanText.length > 0 ? cleanText.replace(/[.!?]+$/, "") : "that";
  const aiMessage = isComplete
    ? `That was wonderful! I loved hearing "${echoSnippet}". You spoke clearly and finished our ${scenario.scenarioTitle} chat like a superstar!`
    : `Awesome! You said: "${echoSnippet}". ${nextGuide.aiLine}`;

  const wordCountBonus = cleanText.split(/\s+/).filter(Boolean).length >= 4 ? 8 : 3;
  const scoreSoFar = Math.min(98, 68 + studentTurnCount * 6 + wordCountBonus);

  return {
    aiMessage,
    gentleTip,
    nextHints: isComplete ? [] : nextGuide.hintChips,
    turnNumber: studentTurnCount,
    isComplete,
    scoreSoFar,
  };
}
