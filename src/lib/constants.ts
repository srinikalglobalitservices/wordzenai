export type UserRole = "STUDENT" | "PARENT" | "TEACHER" | "ADMIN";

export type TopicType =
  | "SPELLING"
  | "REPEAT_SPEAK"
  | "READING"
  | "CONVERSATION"
  | "FILL_BLANKS"
  | "STORY_WRITING"
  | "VOCABULARY"
  | "GRAMMAR"
  | "COMPREHENSION";

export interface TopicMeta {
  type: TopicType;
  label: string;
  shortLabel: string;
  description: string;
  emoji: string;
  colorClass: string;
  bgSoftClass: string;
  borderClass: string;
}

export const TOPICS: Record<TopicType, TopicMeta> = {
  SPELLING: {
    type: "SPELLING",
    label: "Spellings & Dictation",
    shortLabel: "Spellings",
    description: "Listen, unscramble, fill missing letters & master tricky spellings",
    emoji: "🔤",
    colorClass: "text-amber-700",
    bgSoftClass: "bg-amber-50",
    borderClass: "border-amber-200",
  },
  REPEAT_SPEAK: {
    type: "REPEAT_SPEAK",
    label: "Listen & Repeat (Words & Sentences)",
    shortLabel: "Repeat & Speak",
    description: "Hear WordZen say words & sentences, then repeat aloud for pronunciation check",
    emoji: "🎙️",
    colorClass: "text-cyan-700",
    bgSoftClass: "bg-cyan-50",
    borderClass: "border-cyan-200",
  },
  READING: {
    type: "READING",
    label: "Text Reading",
    shortLabel: "Reading",
    description: "Read aloud with AI pronunciation & fluency coaching",
    emoji: "📖",
    colorClass: "text-sky-700",
    bgSoftClass: "bg-sky-50",
    borderClass: "border-sky-200",
  },
  CONVERSATION: {
    type: "CONVERSATION",
    label: "Conversation Buddy",
    shortLabel: "Speaking",
    description: "Speak naturally in real-life role-plays with your AI friend",
    emoji: "🗣️",
    colorClass: "text-emerald-700",
    bgSoftClass: "bg-emerald-50",
    borderClass: "border-emerald-200",
  },
  FILL_BLANKS: {
    type: "FILL_BLANKS",
    label: "Fill in the Blanks",
    shortLabel: "Blanks",
    description: "Complete sentences using smart grammar & context clues",
    emoji: "🧩",
    colorClass: "text-violet-700",
    bgSoftClass: "bg-violet-50",
    borderClass: "border-violet-200",
  },
  STORY_WRITING: {
    type: "STORY_WRITING",
    label: "Story Writing Studio",
    shortLabel: "Stories",
    description: "Write guided or creative stories with AI coaching & read-aloud",
    emoji: "✍️",
    colorClass: "text-rose-700",
    bgSoftClass: "bg-rose-50",
    borderClass: "border-rose-200",
  },
  VOCABULARY: {
    type: "VOCABULARY",
    label: "Vocabulary & Phonics",
    shortLabel: "Words",
    description: "Build word power with audio flashcards, meanings & rhymes",
    emoji: "🌟",
    colorClass: "text-indigo-700",
    bgSoftClass: "bg-indigo-50",
    borderClass: "border-indigo-200",
  },
  GRAMMAR: {
    type: "GRAMMAR",
    label: "Grammar Mastery",
    shortLabel: "Grammar",
    description: "Master nouns, tenses, punctuation & sentence craft",
    emoji: "🛠️",
    colorClass: "text-teal-700",
    bgSoftClass: "bg-teal-50",
    borderClass: "border-teal-200",
  },
  COMPREHENSION: {
    type: "COMPREHENSION",
    label: "Listening & Comprehension",
    shortLabel: "Comprehension",
    description: "Listen or read closely and answer smart understanding quests",
    emoji: "🎧",
    colorClass: "text-orange-700",
    bgSoftClass: "bg-orange-50",
    borderClass: "border-orange-200",
  },
};

export const TOPIC_LIST: TopicMeta[] = Object.values(TOPICS);

export interface ClassLevelMeta {
  level: number;
  name: string;
  ageRange: string;
  badgeTitle: string;
  focusSummary: string;
  difficultyLabel: string;
  accentGradient: string;
}

export const CLASS_LEVELS: Record<number, ClassLevelMeta> = {
  1: {
    level: 1,
    name: "Class 1",
    ageRange: "Ages 6–7",
    badgeTitle: "Phonics Explorer",
    focusSummary: "CVC spellings, sight words, short read-alouds, simple greetings & picture sentences",
    difficultyLabel: "Tier 1 · Foundations",
    accentGradient: "from-sky-500 to-cyan-400",
  },
  2: {
    level: 2,
    name: "Class 2",
    ageRange: "Ages 7–8",
    badgeTitle: "Sentence Builder",
    focusSummary: "Silent-e spellings, 4–6 sentence stories, daily routines, articles & guided 4-line writing",
    difficultyLabel: "Tier 2 · Building Blocks",
    accentGradient: "from-emerald-500 to-teal-400",
  },
  3: {
    level: 3,
    name: "Class 3",
    ageRange: "Ages 8–9",
    badgeTitle: "Fluency Voyager",
    focusSummary: "Compound & suffix spellings, expressive reading, role-play dialogues, tenses & paragraph stories",
    difficultyLabel: "Tier 3 · Everyday Fluency",
    accentGradient: "from-amber-500 to-orange-400",
  },
  4: {
    level: 4,
    name: "Class 4",
    ageRange: "Ages 9–10",
    badgeTitle: "Expression Crafter",
    focusSummary: "Homophones & multi-syllable spellings, multi-paragraph reading, inference & descriptive stories",
    difficultyLabel: "Tier 4 · Rich Expression",
    accentGradient: "from-violet-500 to-purple-400",
  },
  5: {
    level: 5,
    name: "Class 5",
    ageRange: "Ages 10–11",
    badgeTitle: "Confident Speaker",
    focusSummary: "Irregular/academic spellings, fluent intonation, opinion debates, clauses, idioms & 200-word stories",
    difficultyLabel: "Tier 5 · Mastery & Debate",
    accentGradient: "from-rose-500 to-pink-500",
  },
};

export function getPortalHome(role: UserRole): string {
  switch (role) {
    case "STUDENT":
      return "/student";
    case "PARENT":
      return "/parent";
    case "TEACHER":
      return "/teacher";
    case "ADMIN":
      return "/admin";
  }
}

/** Formats dates deterministically across SSR and browser locales. */
export function formatDisplayDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
