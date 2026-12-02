export interface CompactWordTuple {
  word: string;
  pos: string;
  hint: string;
  def: string;
  sent: string;
}

export interface WeekBankEntry {
  week: number;
  emoji: string;
  setting: string;
  persona: string;
  words: [CompactWordTuple, CompactWordTuple, CompactWordTuple, CompactWordTuple];
  storyPrompt: string;
  passageLead: string;
  grammarRuleTitle: string;
  grammarSummary: string;
  powerWords: [string, string, string];
}
