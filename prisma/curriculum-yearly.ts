import { TopicType } from "../src/lib/constants";
import {
  AnyLessonContent,
  ComprehensionContent,
  ConversationContent,
  FillBlanksContent,
  GrammarContent,
  ReadingContent,
  RepeatSpeakContent,
  SpellingContent,
  StoryWritingContent,
  VocabularyContent,
} from "../src/lib/lesson-types";
import { CLASS_1_WEEK_BANKS } from "./banks/class1-weeks";
import { CLASS_2_WEEK_BANKS } from "./banks/class2-weeks";
import { CLASS_3_WEEK_BANKS } from "./banks/class3-weeks";
import { CLASS_4_WEEK_BANKS } from "./banks/class4-weeks";
import { CLASS_5_WEEK_BANKS } from "./banks/class5-weeks";
import { WeekBankEntry } from "./banks/types";

export interface GeneratedLessonDef {
  weekNumber: number;
  topicType: TopicType;
  title: string;
  subtitle: string;
  difficultyTier: number;
  estimatedMinutes: number;
  xpReward: number;
  orderIndex: number;
  content: AnyLessonContent;
}

export interface WeeklyThemeMeta {
  weekNumber: number;
  quarter: number;
  title: string;
  theme: string;
  difficultyLabel: string;
}

const WEEKLY_TITLES_BY_CLASS: Record<number, Array<{ title: string; theme: string }>> = {
  1: [
    { title: "Sounds, Spellings & Word Pronunciation", theme: "CVC words, phonics blends & short read-alouds" },
    { title: "Hello World Speaking & Naming Words", theme: "Simple greetings, capital letters & a/an" },
    { title: "Home Spellings, Reading & Listening", theme: "Family sight words, short lines & story questions" },
    { title: "First Picture Sentences & Mini Story", theme: "Guided 2-sentence picture captions after foundations" },
    { title: "Animal Friends & Action Sounds", theme: "Pet words, action verbs & sound blends" },
    { title: "Colors, Shapes & Toys", theme: "Describing toys, plurals & listening" },
    { title: "Yummy Fruits & Healthy Food", theme: "Likes/dislikes speaking & sight spellings" },
    { title: "My Classroom & School Day", theme: "Polite classroom talk & naming words" },
    { title: "Sunny Weather & Rain", theme: "Short weather read-alouds & spelling review" },
    { title: "Playtime at the Park", theme: "Verbs in action & guided captions" },
    { title: "Helpful Community Heroes", theme: "Asking simple questions & digraphs" },
    { title: "Garden & Nature Walk", theme: "Sequencing sentences & picture tales" },
    { title: "Kindness & Class 1 Showcase", theme: "Quarter 1 pronunciation & sight word review" },
    { title: "Morning Wake-Up & Breakfast", theme: "Daily morning words & crisp 'ch'/'sh' blends" },
    { title: "Happy Pets at Home", theme: "Short 'i' & 'o' words plus pet talk" },
    { title: "Counting Stars & Moonbeams", theme: "Bedtime reading lines & singular/plural" },
    { title: "Big & Small Opposites", theme: "Describing words & gentle sentence repetition" },
    { title: "Magic Phonics Train", theme: "Long 'a' sounds & action rhymes" },
    { title: "Visiting Grandma's Kitchen", theme: "Cooking nouns & polite thank-you lines" },
    { title: "Splashy Bath & Soap Bubbles", theme: "Clean habits vocabulary & short blends" },
    { title: "Fast Cars & Yellow Buses", theme: "Travel words & 'this/that' sentences" },
    { title: "Birds Singing in the Mango Tree", theme: "Nature listening & 3-word captions" },
    { title: "Drawing With Rainbow Crayons", theme: "Color adjectives & picture story prompts" },
    { title: "Rainy Day Puddles & Boots", theme: "Wet weather spellings & action verbs" },
    { title: "Helping Friends Share Toys", theme: "Polite sharing talk & question marks" },
    { title: "Mid-Year Phonics Star Check", theme: "Quarter 2 speaking fluency & word check" },
    { title: "Little Seed Growing Tall", theme: "Plant life sequence & soft vowel teams" },
    { title: "Fun at the Zoo Gate", theme: "Wild animal names & sound imitation" },
    { title: "Sweet Bakery & Warm Loaves", theme: "Smell & taste words & short reading" },
    { title: "Clean Room & Tidy Shelf", theme: "'In/on/under' position words in rooms" },
    { title: "Butterfly Wings & Flowers", theme: "Springtime blends & gentle sentences" },
    { title: "Picnic Basket by the Pond", theme: "Food nouns & simple conversation turns" },
    { title: "Drumbeat & Dancing Feet", theme: "Music rhythm words & clap syllables" },
    { title: "Friendly Postman & Letters", theme: "Neighborhood greetings & short answers" },
    { title: "Snowy Mountain Picture Book", theme: "Cold weather words & guided story starters" },
    { title: "Treasure Hunt in the Yard", theme: "Clue reading & direction words" },
    { title: "Clock Ticks & Bedtime Tales", theme: "Time words & sleepy read-aloud lines" },
    { title: "Farmyard Barn & Red Tractor", theme: "Farm animals & short '-at/-an' families" },
    { title: "Quarter 3 Reading Spark", theme: "Expressive sentences & listening accuracy" },
    { title: "Kites Flying in the Wind", theme: "Sky words & '-ing' action endings" },
    { title: "Caring for Tiny Puppies", theme: "Kindness verbs & two-sentence stories" },
    { title: "Ice Cream Cart on Sunday", theme: "Polite ordering & flavor adjectives" },
    { title: "Paper Boats in the Stream", theme: "Water blends & sequence comprehension" },
    { title: "Smiling Moon & Rocket Ride", theme: "Space dream words & creative captions" },
    { title: "Grandparent Story Circle", theme: "Listening for story details & retelling" },
    { title: "Spring Festival Lights", theme: "Celebration words & cheerful greetings" },
    { title: "Tiny Ants Working Together", theme: "Teamwork sentences & plural '-s'" },
    { title: "Bridge to Silent-E Words", theme: "Previewing 'cake', 'bike' & 'home' endings" },
    { title: "My Favorite Book Cover", theme: "Explaining why we like a story" },
    { title: "Sunny Beach & Sea Shells", theme: "Ocean blends & 3-sentence tales" },
    { title: "Proud Reader Certificate Practice", theme: "Smooth read-aloud pacing & dictation" },
    { title: "Class 1 Graduation Quest", theme: "Full Class 1 mastery & Class 2 readiness" },
  ],
  2: [
    { title: "Silent-E Spellings & Word Sounds", theme: "Long vowels, action words & short story reading" },
    { title: "Morning Routine Talk & Pronouns", theme: "Daily speaking, in/on/under & pronouns" },
    { title: "Street & Market Reading Quest", theme: "Sight spellings, neighborhood read-aloud & comprehension" },
    { title: "Guided 4-Sentence Story Frame", theme: "Who, Where & What Happened story writing" },
    { title: "Wonders of Water & Sky", theme: "Vowel teams & nature descriptions" },
    { title: "Healthy Habits & Time Words", theme: "Morning chats & verb matching" },
    { title: "Helping Hands at Home", theme: "Polite requests & 4-line stories" },
    { title: "Travel & Wheels Adventure", theme: "Prepositions & picture journeys" },
    { title: "Music, Art & Opposites", theme: "Rhymes, opposites & expressive reading" },
    { title: "Curious Bugs & Garden Birds", theme: "Past clues & short comprehension" },
    { title: "Fairytales & Feelings", theme: "Character dialogues & adjectives" },
    { title: "Planet Caretakers", theme: "Compound words & recycling talks" },
    { title: "Class 2 Fluency Festival", theme: "Quarter 1 showcase & silent-e review" },
    { title: "Double Vowel Teams (ai / oa)", theme: "Rain, boat & coat vowel team spellings" },
    { title: "At the Toy Library", theme: "Borrowing politely & pronoun accuracy" },
    { title: "Clever Squirrel's Acorn Plan", theme: "Forest comprehension & story retelling" },
    { title: "Sports Day Races & Cheers", theme: "Action verbs in '-ed' past form" },
    { title: "Postcard From the Hills", theme: "Describing places with clear adjectives" },
    { title: "Magic Seeds & Kitchen Pots", theme: "Step-by-step sequence words (first, next)" },
    { title: "Train Whistle Across the Valley", theme: "Expressive read-alouds & blends" },
    { title: "Kind Doctor & Clinic Visit", theme: "Polite health talk & question words" },
    { title: "Night Sky Fireflies", theme: "Compound words & descriptive captions" },
    { title: "Baking Banana Muffins", theme: "Measurement nouns & command verbs" },
    { title: "Rainforest Frogs & Vines", theme: "Fact reading & detail questions" },
    { title: "Shadow Puppets on the Wall", theme: "Creative 4-sentence story craft" },
    { title: "Mid-Year Speaking Sprint", theme: "Quarter 2 fluency, spellings & dialogue" },
    { title: "Friendly Neighborhood Fire Station", theme: "Community helpers & past tense" },
    { title: "Lost Kite Mystery", theme: "Asking Who/Where/Why comprehension" },
    { title: "Seasons of the Mango Grove", theme: "Compare hot/cool/breezy descriptions" },
    { title: "Clockmakers & Half-Past Time", theme: "Telling time sentences & daily schedules" },
    { title: "Shell Collectors by the Pier", theme: "Plurals (-s / -es) & coastal reading" },
    { title: "Robot Helper at School", theme: "Future wishes & polite instructions" },
    { title: "Painting the School Mural", theme: "Adjectives of color, texture & size" },
    { title: "Under the Umbrella", theme: "Prepositions (above, beside, behind)" },
    { title: "Little Lantern Parade", theme: "Celebration vocabulary & read-aloud" },
    { title: "Sailing on Blue Lake", theme: "Long 'ee'/'ea' patterns & water dialogue" },
    { title: "Honest Fox & Sharing Lesson", theme: "Character feelings & moral questions" },
    { title: "Gardening With Grandpa", theme: "Tools, soil & 5-sentence guided story" },
    { title: "Quarter 3 Young Reader Cup", theme: "Confidence check across 65 WPM targets" },
    { title: "Mountain Stream & Pebbles", theme: "Vivid verbs & silent consonant awareness" },
    { title: "Bicycle Repair Teamwork", theme: "Problem-solving chat & pronouns" },
    { title: "Museum of Tiny Trains", theme: "Past vs present tense matching" },
    { title: "Windmills Spinning Fast", theme: "Simple science reading & cause clues" },
    { title: "Pajama Reading Campout", theme: "Expressive dialogue lines & voice pauses" },
    { title: "Fruit Orchard Harvest", theme: "Countable nouns & polite offers" },
    { title: "Paper Airplane Contest", theme: "Comparative words (higher, faster)" },
    { title: "Bridge Across Whisper Creek", theme: "Two-paragraph starter & Power Words" },
    { title: "Friendly Riddle Club", theme: "Listening carefully to clue words" },
    { title: "Preparing for Class 3 Rules", theme: "Suffix '-ing'/'-ed' doubling preview" },
    { title: "Young Storyteller Portfolio", theme: "Polishing 5-sentence stories with ending twists" },
    { title: "Class 2 Final Fluency Relay", theme: "Comprehensive Year-End reading & spelling" },
    { title: "Class 2 Graduation Bridge", theme: "Class 2 mastery & Class 3 readiness" },
  ],
  3: [
    { title: "Compound Spellings & Expressive Reading", theme: "Suffix rules, root words & dialogue reading" },
    { title: "Book Fair Role-Play & Verb Tenses", theme: "Polite conversations, present/past/future & blanks" },
    { title: "Market Fluency & Honeybee Science", theme: "Listening comprehension & Week 3 spellings" },
    { title: "Beginning–Middle–End Story Arc", theme: "1-paragraph structured story writing" },
    { title: "Mysteries of Space", theme: "Non-fiction reading & question words" },
    { title: "Sports & Teamwork", theme: "Past tense tales & prepositions" },
    { title: "Inventors & Young Makers", theme: "How things work & paragraph craft" },
    { title: "Festivals Around Us", theme: "Vivid adjectives & descriptive speaking" },
    { title: "Forest Trail Adventures", theme: "Sequencing & expressive reading" },
    { title: "Junior Reporters", theme: "Interview role-play & punctuation" },
    { title: "Ocean Explorers", theme: "Fact-finding reading & root words" },
    { title: "Puzzle & Riddle Masters", theme: "Double consonants & logical speaking" },
    { title: "Class 3 Speaker Summit", theme: "Quarter 1 fluency & tense mastery check" },
    { title: "Solar Panel Roofs & Clean Power", theme: "Science vocabulary & cause-and-effect" },
    { title: "School Science Fair Pitch", theme: "Explaining an experiment in 4 polite turns" },
    { title: "Prefix Power (un- / re- / pre-)", theme: "Word-building patterns & meaning clues" },
    { title: "Journey of a Monsoon Cloud", theme: "Water cycle reading & 85 WPM pacing" },
    { title: "The Missing Library Bookmark", theme: "Mystery dialogue story & quotation basics" },
    { title: "Conjunction Connectors (and/but/because)", theme: "Joining ideas smoothly in writing" },
    { title: "Coral Reef Gardeners", theme: "Marine life comprehension & inference" },
    { title: "Baking Bread in the Village Oven", theme: "Adverbs of manner (-ly) in action" },
    { title: "Chess Club Strategy Talk", theme: "Polite turn-taking & future tense 'will'" },
    { title: "Ancient Compass & Map Reading", theme: "Directional vocabulary & sequencing" },
    { title: "Desert Camel Caravan", theme: "Sensory adjectives & vivid paragraphs" },
    { title: "Comic Strip Dialogue Lab", theme: "Writing lively conversations with tags" },
    { title: "Mid-Year Class 3 Fluency Check", theme: "Quarter 2 dictation, tenses & reading" },
    { title: "Migrating Birds Across Continents", theme: "Non-fiction main idea & evidence" },
    { title: "Fixing the Neighborhood Swing", theme: "Teamwork role-play & helpful modals" },
    { title: "Suffixes (-ful / -less / -ness)", theme: "Building descriptive nouns & adjectives" },
    { title: "Mountain Railway Bridges", theme: "Engineering facts & past continuous clues" },
    { title: "Pottery Wheel & Clay Crafts", theme: "Procedural writing (First, Then, Finally)" },
    { title: "Why Trees Whisper in Wind", theme: "Poetic rhythm & expressive pauses" },
    { title: "Junior Weather Forecaster", theme: "Forecast speaking script & clear enunciation" },
    { title: "Homophone Detectives (there/their)", theme: "Context clues in fill-in-the-blanks" },
    { title: "Treehouse Inventors Guild", theme: "Problem-solution 1-paragraph story" },
    { title: "Underground Cave Echoes", theme: "Sound vocabulary & crisp articulation" },
    { title: "Helpful Neighbor Swap Market", theme: "Comparing items (cheaper, sturdier)" },
    { title: "Stargazing With a Telescope", theme: "Constellation facts & curiosity questions" },
    { title: "Quarter 3 Orator Showcase", theme: "Expressive reading at 85+ WPM" },
    { title: "Silk Weaving Heritage", theme: "Cultural reading comprehension" },
    { title: "Irregular Past Tense Sprint", theme: "Went, caught, thought, wrote mastery" },
    { title: "Eco Composters at School", theme: "Persuasive sentences using 'because'" },
    { title: "The Clocktower Pigeon", theme: "Descriptive character introduction" },
    { title: "Radio Host Book Review", theme: "Recommending a favorite chapter clearly" },
    { title: "Polar Bear & Arctic Ice", theme: "Habitat vocabulary & detail recall" },
    { title: "Tricky Spelling Pairs (-ei / -ie)", theme: "Focused dictation & phonics review" },
    { title: "Bridge Construction Challenge", theme: "Giving clear multi-step instructions" },
    { title: "Story Twist Workshop", theme: "Writing surprising endings smoothly" },
    { title: "Preposition Maze & Phrases", theme: "Through, across, beneath, alongside" },
    { title: "Class 3 Best Story Anthology", theme: "Editing for punctuation & strong verbs" },
    { title: "Year-End Fluency & Vocab Review", theme: "Quarter 4 cumulative English check" },
    { title: "Class 3 Speaker Graduation", theme: "Class 3 mastery & Class 4 readiness" },
  ],
  4: [
    { title: "Homophones, Roots & Lighthouse Reading", theme: "Multi-syllable spellings, prefixes & comparison grammar" },
    { title: "Science Teamwork & Inference Quest", theme: "Explaining reasons, cloze & cause-effect reading" },
    { title: "Descriptive Story & Explorer Spellings", theme: "2-paragraph vivid story writing & desert read-aloud" },
    { title: "Time Travelers Journal", theme: "Historical reading & past continuous" },
    { title: "Science in the Kitchen", theme: "Sequencing steps & adverbs" },
    { title: "Eco Warriors Debate Prep", theme: "Persuasive speaking & conjunctions" },
    { title: "Myths, Legends & Motives", theme: "Multi-paragraph reading & character analysis" },
    { title: "World Explorers", theme: "Prefixes/suffixes & travel logs" },
    { title: "Creative Problem Solvers", theme: "Polite disagreement & comparisons" },
    { title: "Poetry, Rhythm & Similes", theme: "Stress, intonation & figurative words" },
    { title: "Digital Citizens", theme: "Clear explanations & cloze passages" },
    { title: "Young Authors Guild", theme: "Dialogue writing & peer editing" },
    { title: "Class 4 Orator Cup", theme: "Quarter 1 portfolio & inference check" },
    { title: "How Bridges Hold Massive Weight", theme: "Informational text & physics terms" },
    { title: "Subordinating Conjunctions Mastery", theme: "Although, unless, whenever, since" },
    { title: "Botanical Sketchbook Notes", theme: "Precise observation vocabulary" },
    { title: "Deep-Sea Submarines & Bioluminescence", theme: "Multi-paragraph 105 WPM reading" },
    { title: "Debating School Uniforms Politely", theme: "Supporting opinions with two reasons" },
    { title: "The Forgotten Brass Compass", theme: "2-paragraph suspense narrative" },
    { title: "Greek & Latin Roots (tele / bio / geo)", theme: "Unlocking unfamiliar academic words" },
    { title: "Similes, Metaphors & Sensory Detail", theme: "Figurative expression in stories" },
    { title: "Astronomy & Mars Rover Logs", theme: "Fact vs opinion comprehension" },
    { title: "Direct & Indirect Speech Basics", theme: "Reporting what speakers said accurately" },
    { title: "Rainwater Harvesting Pioneers", theme: "Community innovation reading" },
    { title: "Podcast Host Interview Practice", theme: "Follow-up questions & active listening" },
    { title: "Mid-Year Class 4 Assessment", theme: "Quarter 2 multi-skill benchmark" },
    { title: "Silk Road Spice Merchants", theme: "Historical cause-and-effect inference" },
    { title: "Adverbial Phrases & Time Clauses", theme: "Varying sentence openings skillfully" },
    { title: "Volcano Observatories & Tectonics", theme: "Technical spellings & dictation" },
    { title: "Writing From Another Perspective", theme: "First-person character diary entry" },
    { title: "Renewable Wind & Tidal Turbines", theme: "Explanatory speaking & transitions" },
    { title: "Character Motivation & Conflict", theme: "Inferring feelings beyond dialogue" },
    { title: "Modal Verbs of Possibility", theme: "Might, could, should, must precision" },
    { title: "Observing Honeybee Communication", theme: "Science summary reading" },
    { title: "Creating Tension in Paragraph 2", theme: "Show-don't-tell writing workshop" },
    { title: "Newsroom Fact-Checking Sprint", theme: "Spotting bias & checking evidence" },
    { title: "Silent-Letter & '-tion/-sion' Lab", theme: "Complex spelling pattern fluency" },
    { title: "Glacier Explorers & Climate Clues", theme: "Data interpretation in reading" },
    { title: "Quarter 3 Expression & Inference", theme: "105 WPM fluency & analytical answers" },
    { title: "Architects of Bamboo Pavilions", theme: "Sustainable design vocabulary" },
    { title: "Relative Pronouns (who, which, that)", theme: "Combining ideas cleanly in clauses" },
    { title: "Town Hall Recycling Proposal", theme: "Persuasive pitch & rebuttal speaking" },
    { title: "Midnight Observatory Mystery", theme: "Atmospheric 2-paragraph fiction" },
    { title: "Idioms in Everyday English", theme: "Figurative vs literal meaning mastery" },
    { title: "Story of the Telegraph & Morse Code", theme: "Communication history comprehension" },
    { title: "Homographs & Multiple Meanings", theme: "Lead, tear, bow, object in context" },
    { title: "Young Museum Guide Tour", theme: "Clear spoken transitions & warmth" },
    { title: "Editing Drafts for Vivid Verbs", theme: "Replacing 'said/walked' with stronger verbs" },
    { title: "Comparing Two Perspectives", theme: "Balanced analytical paragraphing" },
    { title: "Class 4 Capstone Fiction Draft", theme: "140-word illustrated narrative" },
    { title: "Cumulative Year-End Grammar & Spellings", theme: "Quarter 4 mastery verification" },
    { title: "Class 4 Orator Graduation", theme: "Class 4 mastery & Class 5 bridge" },
  ],
  5: [
    { title: "Silent Letters, Idioms & Fluent Reading", theme: "Academic spellings, figurative words & direct speech" },
    { title: "Student Council Debate & Inference", theme: "Defending opinions, complex cloze & library history" },
    { title: "Time Capsule Story & Architecture", theme: "150-word story with dialogue & persuasive spellings" },
    { title: "Global Cultures & Clauses", theme: "Fluent intonation & dependent clauses" },
    { title: "Future Tech & Innovation", theme: "Opinion defense & academic vocabulary" },
    { title: "Biographies of Courage", theme: "Inference, summary & active/passive voice" },
    { title: "Creative Fiction Lab", theme: "Conflict, climax & Power Words" },
    { title: "Earth & Climate Action", theme: "Persuasive speeches & modal verbs" },
    { title: "Media & Young Anchors", theme: "News reading & voice projection" },
    { title: "Logic, Riddles & Nuance", theme: "Irregular spellings & critical reading" },
    { title: "Leadership & Negotiation", theme: "Team role-play & phrasal verbs" },
    { title: "Capstone Story Anthology", theme: "200-word polished story & read-aloud" },
    { title: "Class 5 Graduation Debate", theme: "Quarter 1 eloquence & argument showcase" },
    { title: "Renaissance Sketchbooks & Curiosity", theme: "Academic reading & 125 WPM pacing" },
    { title: "Complex Clauses & Semicolons", theme: "Sophisticated sentence variety" },
    { title: "Ethical AI & Young Inventors", theme: "Structured debate with counterarguments" },
    { title: "Ocean Trenches & Hydrothermal Vents", theme: "Scientific inference & dense vocabulary" },
    { title: "Mastering Active vs Passive Voice", theme: "Precision grammar in reports" },
    { title: "Dialogue-Driven Mystery Writing", theme: "180-word multi-scene narrative" },
    { title: "Etymology & Borrowed Words", theme: "Tracing roots from Greek, Latin & French" },
    { title: "Rhetoric: Ethos, Pathos & Logos", theme: "Identifying persuasion techniques" },
    { title: "Micro-Fiction: Tension in 150 Words", theme: "Concise phrasing & strong openings" },
    { title: "Phrasal Verbs & Nuanced Idioms", theme: "Natural conversational fluency" },
    { title: "Urban Forests & Vertical Farming", theme: "Synthesizing evidence across paragraphs" },
    { title: "Model UN Mini-Delegate Speech", theme: "Diplomatic speaking & rebuttal turns" },
    { title: "Mid-Year Academic Benchmark", theme: "Quarter 2 comprehensive Class 5 check" },
    { title: "Cartography & Age of Navigation", theme: "Primary-source style comprehension" },
    { title: "Conditionals (Zero, First, Second)", theme: "Expressing hypothetical reasoning" },
    { title: "Orthography: '-able/-ible' & '-ence/-ance'", theme: "Advanced spelling rules & dictation" },
    { title: "Historical Fiction Perspective", theme: "Weaving authentic setting details" },
    { title: "Acoustics & How Music Moves Air", theme: "Clear scientific explanation speaking" },
    { title: "Author's Tone, Irony & Subtext", theme: "Reading between the lines" },
    { title: "Participle Phrases & Concise Prose", theme: "Tightening repetitive sentences" },
    { title: "Clean Water Engineering Case Study", theme: "Problem-solution analytical reading" },
    { title: "Turning Conflict Into Resolution", theme: "Character growth in long fiction" },
    { title: "Socratic Seminar Practice", theme: "Building respectfully on peers' points" },
    { title: "Silent Letters & Tricky Loanwords", theme: "Rhythm, silhouette, camouflage spellings" },
    { title: "Satellites & Earth Observation", theme: "Cause-effect & data comprehension" },
    { title: "Quarter 3 Public Speaking Cup", theme: "125 WPM pacing & vocal emphasis" },
    { title: "Parallel Structure in Persuasion", theme: "Memorable speechwriting craft" },
    { title: "Editorial Writing: Opinion + Evidence", theme: "Structuring persuasive paragraphs" },
    { title: "Classical Fables Reimagined", theme: "Modern retelling with sharp dialogue" },
    { title: "Grammar Proofreading Clinic", theme: "Fixing comma splices & subject-verb agreement" },
    { title: "Documentary Narration Read-Aloud", theme: "Measured, authoritative storytelling voice" },
    { title: "Biodiversity Corridors & Conservation", theme: "Critical synthesis comprehension" },
    { title: "Precision Vocabulary: Synonyms in Context", theme: "Distinguishing shades of meaning" },
    { title: "Negotiating a Community Park Plan", theme: "Compromise & constructive speaking" },
    { title: "Anthology Capstone: Polished Narrative", theme: "200+ word story with vivid arc" },
    { title: "Middle-School Bridge Grammar", theme: "Clauses, modifiers & punctuation review" },
    { title: "Final Persuasive Keynote Speech", theme: "Delivering & defending an original thesis" },
    { title: "Year-End Class 5 Mastery Review", theme: "Comprehensive 9-skill cumulative check" },
    { title: "Class 5 Primary Graduation Finale", theme: "Primary English mastery showcase" },
  ],
};

const TOPIC_ROTATION: TopicType[][] = [
  ["SPELLING", "READING", "COMPREHENSION"],
  ["VOCABULARY", "CONVERSATION", "GRAMMAR"],
  ["REPEAT_SPEAK", "FILL_BLANKS", "STORY_WRITING"],
  ["SPELLING", "GRAMMAR", "READING"],
  ["VOCABULARY", "COMPREHENSION", "STORY_WRITING"],
  ["REPEAT_SPEAK", "CONVERSATION", "FILL_BLANKS"],
];

const BANKS_BY_CLASS: Record<number, WeekBankEntry[]> = {
  1: CLASS_1_WEEK_BANKS,
  2: CLASS_2_WEEK_BANKS,
  3: CLASS_3_WEEK_BANKS,
  4: CLASS_4_WEEK_BANKS,
  5: CLASS_5_WEEK_BANKS,
};

function makeMissingPattern(word: string): string {
  const chars = word.replace(/[^a-zA-Z]/g, "").split("");
  if (chars.length <= 3) {
    return `${chars[0]} _ ${chars[chars.length - 1] ?? ""}`.trim();
  }
  const mid = Math.floor(chars.length / 2);
  return chars
    .map((ch, idx) => (idx === mid || idx === mid - 1 ? "_" : ch))
    .join(" ");
}

function splitSentenceOnWord(sentence: string, word: string): { before: string; after: string; matched: string } {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b(${escaped})\\b`, "i");
  const match = sentence.match(re);
  if (match && match.index !== undefined) {
    const matched = match[1];
    return {
      before: sentence.slice(0, match.index),
      after: sentence.slice(match.index + matched.length),
      matched,
    };
  }
  return { before: `${sentence} (`, after: ")", matched: word };
}

function buildSpellingLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  return {
    weekNumber,
    topicType: "SPELLING",
    title: `Week ${weekNumber} Spellings: ${themeTitle.split("&")[0].trim()}`,
    subtitle: `Class ${classLevel} · ${bank.setting} dictation & spelling mastery`,
    difficultyTier: Math.min(5, classLevel + Math.floor((weekNumber - 1) / 20)),
    estimatedMinutes: 6 + classLevel,
    xpReward: 25 + classLevel * 5 + Math.floor(weekNumber / 10) * 5,
    orderIndex: 1,
    content: {
      modeLabel: `Month ${Math.ceil(weekNumber / 4)} · Week ${weekNumber} Spellings`,
      allowTileUnscramble: classLevel <= 3,
      requireFullTyping: classLevel >= 3,
      words: bank.words.map((item) => ({
        word: item.word,
        phoneticHint: item.hint,
        exampleSentence: item.sent,
        missingPattern: makeMissingPattern(item.word),
        difficultyNote: `${bank.setting} · ${item.pos}`,
      })),
    } satisfies SpellingContent,
  };
}

function buildRepeatSpeakLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  const items = [
    ...bank.words.slice(0, 2).map((w) => ({
      kind: "word" as const,
      promptText: w.word,
      phoneticTip: w.hint,
      focusTip: `Say "${w.word}" clearly — syllable stress: ${w.hint}`,
    })),
    ...bank.words.slice(0, 3).map((w) => ({
      kind: "sentence" as const,
      promptText: w.sent,
      phoneticTip: `Key word: ${w.word}`,
      focusTip:
        classLevel <= 2
          ? "Speak each word at a calm, cheerful pace."
          : "Pause briefly at punctuation and articulate word endings clearly.",
    })),
  ];

  return {
    weekNumber,
    topicType: "REPEAT_SPEAK",
    title: `Week ${weekNumber} Repeat & Speak: ${themeTitle.split("&")[0].trim()}`,
    subtitle: `Echo ${bank.setting} words and lines with 3D WordZen`,
    difficultyTier: classLevel,
    estimatedMinutes: 6 + classLevel,
    xpReward: 25 + classLevel * 5,
    orderIndex: 2,
    content: {
      modeLabel: `Week ${weekNumber} · ${bank.setting}`,
      items,
    } satisfies RepeatSpeakContent,
  };
}

function buildVocabularyLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  return {
    weekNumber,
    topicType: "VOCABULARY",
    title: `Week ${weekNumber} Word Explorer: ${themeTitle.split("&")[0].trim()}`,
    subtitle: `Master 4 Class ${classLevel} words from ${bank.setting}`,
    difficultyTier: classLevel,
    estimatedMinutes: 6 + classLevel,
    xpReward: 25 + classLevel * 5,
    orderIndex: 3,
    content: {
      theme: `Week ${weekNumber} · ${themeTitle}`,
      cards: bank.words.map((w, idx) => ({
        word: w.word,
        partOfSpeech: w.pos,
        pronunciation: w.hint,
        meaning: w.def,
        exampleSentence: w.sent,
        synonymOrRhyming: `${bank.powerWords[idx % bank.powerWords.length]} · ${bank.setting}`,
        emoji: bank.emoji,
      })),
    } satisfies VocabularyContent,
  };
}

function buildReadingLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  const passageText = [
    bank.passageLead,
    ...bank.words.map((w) => w.sent),
    `${bank.persona} smiled and encouraged everyone to speak smoothly with pride.`,
  ].join(" ");

  return {
    weekNumber,
    topicType: "READING",
    title: `Week ${weekNumber} Read-Aloud: ${themeTitle}`,
    subtitle: `Read aloud smoothly at ${40 + classLevel * 18} WPM · ${bank.setting}`,
    difficultyTier: classLevel,
    estimatedMinutes: 7 + classLevel,
    xpReward: 30 + classLevel * 5,
    orderIndex: 4,
    content: {
      passageTitle: `Week ${weekNumber}: ${bank.setting}`,
      passageText,
      targetWpm: 40 + classLevel * 18,
      focusWords: bank.words.slice(0, 3).map((w) => w.word),
      expressionTips:
        classLevel <= 2
          ? "Read slowly, trace each word with your eyes, and smile on joyful lines."
          : "Maintain steady breathing, crisp endings, and natural expression at punctuation.",
    } satisfies ReadingContent,
  };
}

function buildConversationLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  const maxTurns = classLevel <= 2 ? 3 : 4;
  return {
    weekNumber,
    topicType: "CONVERSATION",
    title: `Week ${weekNumber} Buddy Chat: ${themeTitle.split("&")[0].trim()}`,
    subtitle: `Speak interactively with ${bank.persona} at ${bank.setting}`,
    difficultyTier: classLevel,
    estimatedMinutes: 7 + classLevel,
    xpReward: 30 + classLevel * 6,
    orderIndex: 5,
    content: {
      scenarioTitle: `${themeTitle} · ${bank.setting}`,
      aiPersona: bank.persona,
      aiEmoji: bank.emoji,
      setting: bank.setting,
      maxTurns,
      starterPrompts: [
        `Hello ${bank.persona}! Welcome to Week ${weekNumber} at ${bank.setting}. Tell me what you noticed about "${bank.words[0].word}"!`,
      ],
      dialogueGuide: [
        {
          aiLine: `Great to see you at ${bank.setting}! What does "${bank.words[0].word}" mean in your own words?`,
          hintChips: [
            `"${bank.words[0].word}" means ${bank.words[0].def.toLowerCase()}.`,
            bank.words[0].sent,
          ],
          targetGrammarNote: bank.grammarRuleTitle,
        },
        {
          aiLine: `Awesome explanation! Can you share a sentence using "${bank.words[1].word}"?`,
          hintChips: [
            bank.words[1].sent,
            `Today at ${bank.setting}, we noticed "${bank.words[1].word}".`,
          ],
          targetGrammarNote: "Speak cleanly in one full complete sentence.",
        },
        {
          aiLine: `Nicely said! Why does "${bank.words[2].word}" matter during ${themeTitle.toLowerCase()}?`,
          hintChips: [
            bank.words[2].sent,
            `Because it connects to ${themeTitle.toLowerCase()}.`,
          ],
          targetGrammarNote: classLevel >= 3 ? "Include a reason with 'because'." : "Speak cheerfully and clearly.",
        },
        {
          aiLine: `Brilliant! Wrap up Week ${weekNumber} using "${bank.words[3].word}" or one Power Word (${bank.powerWords[0]})!`,
          hintChips: [
            bank.words[3].sent,
            `Everything felt ${bank.powerWords[0]} at ${bank.setting}!`,
          ],
          targetGrammarNote: "Finish with confident clear pacing.",
        },
      ],
    } satisfies ConversationContent,
  };
}

function buildGrammarLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  const [w0, w1, w2, w3] = bank.words;
  const split3 = splitSentenceOnWord(w3.sent, w3.word);
  const brokenSentence = w1.sent.charAt(0).toLowerCase() + w1.sent.slice(1).replace(/[.!?]$/, "");
  const fragmentOption = `${w2.word} near ${bank.setting.toLowerCase()}`;

  return {
    weekNumber,
    topicType: "GRAMMAR",
    title: `Week ${weekNumber} Grammar: ${bank.grammarRuleTitle}`,
    subtitle: `Apply Class ${classLevel} Week ${weekNumber} language rules`,
    difficultyTier: classLevel,
    estimatedMinutes: 7 + classLevel,
    xpReward: 30 + classLevel * 5,
    orderIndex: 6,
    content: {
      ruleTitle: bank.grammarRuleTitle,
      ruleSummary: bank.grammarSummary,
      examples: [w0.sent, w1.sent],
      questions: [
        {
          prompt: `Which word from ${bank.setting} is a ${w0.pos} matching "${w0.def}"?`,
          options: [w0.word, w1.word, w2.word],
          answer: w0.word,
          explanation: `"${w0.word}" (${w0.pos}) means: ${w0.def}.`,
        },
        {
          prompt: `Select the complete, accurately punctuated sentence for Week ${weekNumber} (${themeTitle}):`,
          options: [brokenSentence, w1.sent, fragmentOption],
          answer: w1.sent,
          explanation: "Complete sentences begin with a capital letter, carry a full verb, and finish with punctuation.",
        },
        {
          prompt: `Complete accurately: "${split3.before}___${split3.after}"`,
          options: [split3.matched, w0.word, w2.word],
          answer: split3.matched,
          explanation: `"${w3.word}" fits best because: ${w3.def}.`,
        },
      ],
    } satisfies GrammarContent,
  };
}

function buildFillBlanksLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  const targets = bank.words.slice(0, 3);
  const wordChoices = bank.words.map((x) => x.word);

  return {
    weekNumber,
    topicType: "FILL_BLANKS",
    title: `Week ${weekNumber} Cloze: ${themeTitle.split("&")[0].trim()}`,
    subtitle: `Use ${bank.setting} context clues to fill every sentence cleanly`,
    difficultyTier: classLevel,
    estimatedMinutes: 7 + classLevel,
    xpReward: 30 + classLevel * 5,
    orderIndex: 7,
    content: {
      instructions: `Fill each Week ${weekNumber} blank using ${bank.setting} vocabulary!`,
      typedOnly: classLevel >= 4,
      items: targets.map((target, idx) => {
        const split = splitSentenceOnWord(target.sent, target.word);
        const distractors = wordChoices.filter((wd) => wd !== target.word).slice(0, 2);
        const options = classLevel <= 3 ? [split.matched, ...distractors] : undefined;
        if (options && idx % 2 === 1) {
          options.reverse();
        }
        return {
          sentenceBefore: split.before,
          sentenceAfter: split.after,
          answer: split.matched,
          options,
          hint: `Clue: ${target.def}`,
          grammarTip: `${target.pos} · Sound guide: ${target.hint}`,
        };
      }),
    } satisfies FillBlanksContent,
  };
}

function buildComprehensionLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry,
  allClassBanks: WeekBankEntry[]
): GeneratedLessonDef {
  const altA = allClassBanks[(weekNumber + 3) % allClassBanks.length] ?? bank;
  const altB = allClassBanks[(weekNumber + 9) % allClassBanks.length] ?? bank;
  const [w0, w1, w2] = bank.words;

  const passageText = [
    `${bank.passageLead}`,
    w0.sent,
    w1.sent,
    `${bank.persona} invited everyone at ${bank.setting} to reflect closely on how "${w2.word}" connects to ${themeTitle}.`,
  ].join(" ");

  return {
    weekNumber,
    topicType: "COMPREHENSION",
    title: `Week ${weekNumber} Comprehension: ${themeTitle.split("&")[0].trim()}`,
    subtitle: `Listen & analyze ${bank.setting} details for Class ${classLevel}`,
    difficultyTier: classLevel,
    estimatedMinutes: 8 + classLevel,
    xpReward: 35 + classLevel * 5,
    orderIndex: 8,
    content: {
      passageTitle: `Week ${weekNumber} Story: ${bank.setting}`,
      passageText,
      listenFirst: classLevel <= 3,
      questions: [
        {
          question: `Where did Week ${weekNumber}'s activity take place?`,
          options: [bank.setting, altA.setting, altB.setting],
          answer: bank.setting,
          explanation: `The passage explicitly places this Week ${weekNumber} story at ${bank.setting}.`,
        },
        {
          question: `Based on the passage, what does "${w0.word}" mean?`,
          options: [w0.def, w1.def, w2.def],
          answer: w0.def,
          explanation: `"${w0.word}" means: ${w0.def}.`,
        },
        {
          question: `Who guided learners during this Week ${weekNumber} scene?`,
          options: [altA.persona !== bank.persona ? altA.persona : "Captain Leo", bank.persona, altB.persona !== bank.persona ? altB.persona : "Tutor Nia"],
          answer: bank.persona,
          explanation: `${bank.persona} invited everyone at ${bank.setting} to reflect.`,
        },
      ],
    } satisfies ComprehensionContent,
  };
}

function buildStoryWritingLesson(
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry
): GeneratedLessonDef {
  const minByClass: Record<number, number> = { 1: 12, 2: 25, 3: 50, 4: 85, 5: 130 };
  const maxByClass: Record<number, number> = { 1: 35, 2: 60, 3: 95, 4: 150, 5: 220 };

  return {
    weekNumber,
    topicType: "STORY_WRITING",
    title: `Week ${weekNumber} Story Studio: ${themeTitle.split("&")[0].trim()}`,
    subtitle: `Write a Class ${classLevel} story set at ${bank.setting}`,
    difficultyTier: classLevel,
    estimatedMinutes: 10 + classLevel,
    xpReward: 40 + classLevel * 6,
    orderIndex: 9,
    content: {
      promptTitle: `Week ${weekNumber}: ${bank.setting}`,
      sceneEmoji: bank.emoji,
      storyPrompt: bank.storyPrompt,
      minWords: minByClass[classLevel] ?? 20,
      maxWords: maxByClass[classLevel] ?? 80,
      wordBank: bank.words.map((w) => w.word),
      sentenceStarters: [
        `At ${bank.setting}, ${bank.persona} noticed something intriguing...`,
        bank.words[0].sent,
        `Before Week ${weekNumber} ended, everyone remembered "${bank.words[1].word}" because`,
      ],
      rubricTips: [
        `Practice Week ${weekNumber}'s focus: ${bank.grammarRuleTitle}.`,
        `Try weaving in Week ${weekNumber} words: ${bank.words.slice(0, 2).map((w) => w.word).join(", ")}.`,
        classLevel >= 4
          ? "Connect paragraphs smoothly using vivid sensory actions and dialogue."
          : "Include a clear start, middle event, and happy ending.",
      ],
      powerWordSuggestions: [...bank.powerWords],
    } satisfies StoryWritingContent,
  };
}

function buildLessonForTopic(
  topic: TopicType,
  classLevel: number,
  weekNumber: number,
  themeTitle: string,
  bank: WeekBankEntry,
  allClassBanks: WeekBankEntry[]
): GeneratedLessonDef {
  switch (topic) {
    case "SPELLING":
      return buildSpellingLesson(classLevel, weekNumber, themeTitle, bank);
    case "REPEAT_SPEAK":
      return buildRepeatSpeakLesson(classLevel, weekNumber, themeTitle, bank);
    case "VOCABULARY":
      return buildVocabularyLesson(classLevel, weekNumber, themeTitle, bank);
    case "READING":
      return buildReadingLesson(classLevel, weekNumber, themeTitle, bank);
    case "CONVERSATION":
      return buildConversationLesson(classLevel, weekNumber, themeTitle, bank);
    case "GRAMMAR":
      return buildGrammarLesson(classLevel, weekNumber, themeTitle, bank);
    case "FILL_BLANKS":
      return buildFillBlanksLesson(classLevel, weekNumber, themeTitle, bank);
    case "COMPREHENSION":
      return buildComprehensionLesson(classLevel, weekNumber, themeTitle, bank, allClassBanks);
    case "STORY_WRITING":
      return buildStoryWritingLesson(classLevel, weekNumber, themeTitle, bank);
  }
}

export function getFull52WeeklyThemes(classLevel: number): WeeklyThemeMeta[] {
  const list = WEEKLY_TITLES_BY_CLASS[classLevel] || WEEKLY_TITLES_BY_CLASS[1];
  return list.map((item, idx) => {
    const weekNumber = idx + 1;
    const quarter = Math.ceil(weekNumber / 13);
    const difficultyLabel =
      weekNumber <= 13
        ? "Stage 1 · Foundations"
        : weekNumber <= 26
        ? "Stage 2 · Core Builder"
        : weekNumber <= 39
        ? "Stage 3 · Fluency Boost"
        : "Stage 4 · Year-End Mastery";

    return {
      weekNumber,
      quarter,
      title: item.title,
      theme: item.theme,
      difficultyLabel,
    };
  });
}

export function generateMissingYearlyLessonsForClass(
  classLevel: number,
  existingWeekTopics: Map<number, Set<TopicType>>
): GeneratedLessonDef[] {
  const weeks = getFull52WeeklyThemes(classLevel);
  const classBanks = BANKS_BY_CLASS[classLevel] || CLASS_1_WEEK_BANKS;
  const bankByWeek = new Map<number, WeekBankEntry>(classBanks.map((b) => [b.week, b]));
  const generated: GeneratedLessonDef[] = [];

  for (const w of weeks) {
    if (w.weekNumber <= 3) continue;
    const existingSet = existingWeekTopics.get(w.weekNumber) ?? new Set<TopicType>();
    const bank = bankByWeek.get(w.weekNumber);
    if (!bank) continue;

    const rotation = TOPIC_ROTATION[(w.weekNumber + classLevel - 1) % TOPIC_ROTATION.length];
    let added = existingSet.size;
    for (const topic of rotation) {
      if (added >= 3) break;
      if (existingSet.has(topic)) continue;
      generated.push(buildLessonForTopic(topic, classLevel, w.weekNumber, w.title, bank, classBanks));
      existingSet.add(topic);
      added++;
    }
  }

  return generated;
}
