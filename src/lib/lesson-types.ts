export interface SpellingWordItem {
  word: string;
  phoneticHint: string;
  exampleSentence: string;
  missingPattern: string; // e.g. "c _ t" or "b e _ u t i f u l"
  difficultyNote: string;
}

export interface SpellingContent {
  modeLabel: string;
  allowTileUnscramble: boolean;
  requireFullTyping: boolean;
  words: SpellingWordItem[];
}

export interface RepeatSpeakItem {
  kind: "word" | "sentence";
  promptText: string;
  phoneticTip: string;
  focusTip: string;
}

export interface RepeatSpeakContent {
  modeLabel: string;
  items: RepeatSpeakItem[];
}

export interface ReadingContent {
  passageTitle: string;
  passageText: string;
  targetWpm: number;
  focusWords: string[];
  expressionTips: string;
}

export interface ConversationGuideStep {
  aiLine: string;
  hintChips: string[];
  targetGrammarNote: string;
}

export interface ConversationContent {
  scenarioTitle: string;
  aiPersona: string;
  aiEmoji: string;
  setting: string;
  maxTurns: number;
  starterPrompts: string[];
  dialogueGuide: ConversationGuideStep[];
}

export interface FillBlankItem {
  sentenceBefore: string;
  sentenceAfter: string;
  answer: string;
  options?: string[]; // Provided for Classes 1-3 or scaffolded items; optional for typed Class 4-5
  hint: string;
  grammarTip: string;
}

export interface FillBlanksContent {
  instructions: string;
  typedOnly: boolean;
  items: FillBlankItem[];
}

export interface StoryWritingContent {
  promptTitle: string;
  sceneEmoji: string;
  storyPrompt: string;
  minWords: number;
  maxWords: number;
  wordBank: string[];
  sentenceStarters: string[];
  rubricTips: string[];
  powerWordSuggestions: string[];
}

export interface VocabCard {
  word: string;
  partOfSpeech: string;
  pronunciation: string;
  meaning: string;
  exampleSentence: string;
  synonymOrRhyming: string;
  emoji: string;
}

export interface VocabularyContent {
  theme: string;
  cards: VocabCard[];
}

export interface GrammarQuestion {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface GrammarContent {
  ruleTitle: string;
  ruleSummary: string;
  examples: string[];
  questions: GrammarQuestion[];
}

export interface ComprehensionQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface ComprehensionContent {
  passageTitle: string;
  passageText: string;
  listenFirst: boolean;
  questions: ComprehensionQuestion[];
}

export type AnyLessonContent =
  | SpellingContent
  | RepeatSpeakContent
  | ReadingContent
  | ConversationContent
  | FillBlanksContent
  | StoryWritingContent
  | VocabularyContent
  | GrammarContent
  | ComprehensionContent;
