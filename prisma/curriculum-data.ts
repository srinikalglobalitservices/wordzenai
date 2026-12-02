import { TopicType } from "../src/lib/constants";
import { AnyLessonContent } from "../src/lib/lesson-types";
import { generateMissingYearlyLessonsForClass, getFull52WeeklyThemes } from "./curriculum-yearly";

export interface SeedLessonDef {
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

export function getYearlyWeeklyThemes(classLevel: number) {
  return getFull52WeeklyThemes(classLevel);
}

// Every single class (1 through 5) has flagship Month 1 lessons + unique progressive tasks for all 52 weeks (Months 1–12).
export const LESSONS_BY_CLASS: Record<number, SeedLessonDef[]> = {
  1: [
    {
      weekNumber: 1,
      topicType: "SPELLING",
      title: "Sunny CVC & Blend Spellings",
      subtitle: "Listen and spell short 3–4 letter phonics words",
      difficultyTier: 1,
      estimatedMinutes: 7,
      xpReward: 30,
      orderIndex: 1,
      content: {
        modeLabel: "Phonics & 3–4 Letter Words",
        allowTileUnscramble: true,
        requireFullTyping: false,
        words: [
          { word: "cat", phoneticHint: "c - a - t", exampleSentence: "The little cat sleeps on the mat.", missingPattern: "c _ t", difficultyNote: "Short 'a' CVC word" },
          { word: "sun", phoneticHint: "s - u - n", exampleSentence: "The bright sun shines in the sky.", missingPattern: "s _ n", difficultyNote: "Short 'u' CVC word" },
          { word: "ship", phoneticHint: "sh - i - p", exampleSentence: "A big red ship sails on the sea.", missingPattern: "_ _ i p", difficultyNote: "'sh' blend sound" },
          { word: "frog", phoneticHint: "f - r - o - g", exampleSentence: "The green frog hops by the pond.", missingPattern: "f r _ g", difficultyNote: "'fr' blend sound" },
          { word: "book", phoneticHint: "b - oo - k", exampleSentence: "I read a fun picture book.", missingPattern: "b _ _ k", difficultyNote: "'oo' vowel team" },
        ],
      },
    },
    {
      weekNumber: 1,
      topicType: "READING",
      title: "Sam and His Red Hat",
      subtitle: "Read 4 short, happy sentences aloud with AI coaching",
      difficultyTier: 1,
      estimatedMinutes: 6,
      xpReward: 30,
      orderIndex: 2,
      content: {
        passageTitle: "Sam and His Red Hat",
        passageText: "Sam has a red hat. He puts the hat on his head. His dog runs with him in the sun. Sam is very happy.",
        targetWpm: 45,
        focusWords: ["hat", "puts", "runs", "happy"],
        expressionTips: "Read slowly and smile at the end of each short sentence!",
      },
    },
    {
      weekNumber: 2,
      topicType: "CONVERSATION",
      title: "Saying Hello to Pip the Fox",
      subtitle: "Practice greeting and sharing your favorite color",
      difficultyTier: 1,
      estimatedMinutes: 7,
      xpReward: 35,
      orderIndex: 3,
      content: {
        scenarioTitle: "Meeting a New Friend",
        aiPersona: "Pip the Fox",
        aiEmoji: "🦊",
        setting: "Sunny Playground",
        maxTurns: 3,
        starterPrompts: ["Hello Pip! My name is...", "Hi! I am good."],
        dialogueGuide: [
          {
            aiLine: "Hello friend! My name is Pip. What is your name?",
            hintChips: ["My name is...", "Hello Pip, I am..."],
            targetGrammarNote: "Use 'My name is ...'",
          },
          {
            aiLine: "Nice to meet you! What color do you like?",
            hintChips: ["I like blue.", "My favorite color is red."],
            targetGrammarNote: "Use 'I like ...'",
          },
          {
            aiLine: "Yay! Do you have a pet or a favorite toy?",
            hintChips: ["I have a toy car.", "I like my teddy bear."],
            targetGrammarNote: "Use 'I have a ...'",
          },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "FILL_BLANKS",
      title: "A, An & Happy Naming Words",
      subtitle: "Pick the right word to complete simple Class 1 sentences",
      difficultyTier: 1,
      estimatedMinutes: 6,
      xpReward: 25,
      orderIndex: 4,
      content: {
        instructions: "Tap the best word to finish each sentence!",
        typedOnly: false,
        items: [
          { sentenceBefore: "I see ", sentenceAfter: " big yellow bus.", answer: "a", options: ["a", "an", "are"], hint: "'big' starts with a consonant sound.", grammarTip: "Use 'a' before consonant sounds." },
          { sentenceBefore: "Mia eats ", sentenceAfter: " juicy orange.", answer: "a", options: ["a", "an", "is"], hint: "Listen to 'juicy' — it starts with a 'j' consonant sound!", grammarTip: "Look at the word right after the blank: 'juicy' starts with a consonant sound, so use 'a'." },
          { sentenceBefore: "Arjun holds ", sentenceAfter: " umbrella in the rain.", answer: "an", options: ["a", "an", "are"], hint: "'umbrella' starts with a vowel sound (u).", grammarTip: "Use 'an' before vowel sounds (a, e, i, o, u)." },
          { sentenceBefore: "The puppy ", sentenceAfter: " playing with a ball.", answer: "is", options: ["is", "are", "am"], hint: "One puppy uses 'is'.", grammarTip: "Use 'is' for one person or animal." },
          { sentenceBefore: "Two little birds ", sentenceAfter: " sitting on the tree.", answer: "are", options: ["is", "am", "are"], hint: "More than one bird uses 'are'.", grammarTip: "Use 'are' for two or more things." },
        ],
      },
    },
    {
      weekNumber: 4,
      topicType: "STORY_WRITING",
      title: "My Little Puppy Picture Story",
      subtitle: "Use the word bank to write 2–3 simple sentences",
      difficultyTier: 1,
      estimatedMinutes: 10,
      xpReward: 40,
      orderIndex: 5,
      content: {
        promptTitle: "A Sunny Walk with Puppy",
        sceneEmoji: "🐶🌞🌳",
        storyPrompt: "Look at the puppy in the sunny park! Write 2 or 3 short sentences about what the puppy sees and does.",
        minWords: 10,
        maxWords: 35,
        wordBank: ["puppy", "park", "ball", "runs", "happy", "sun"],
        sentenceStarters: ["My puppy goes to...", "He sees a...", "We play with..."],
        rubricTips: ["Start with a big capital letter.", "End each line with a full stop (.)."],
        powerWordSuggestions: ["fluffy", "bright", "jumps"],
      },
    },
    {
      weekNumber: 1,
      topicType: "VOCABULARY",
      title: "Morning Phonics & Sight Words",
      subtitle: "Learn 5 bright everyday words with sound & pictures",
      difficultyTier: 1,
      estimatedMinutes: 6,
      xpReward: 25,
      orderIndex: 6,
      content: {
        theme: "Friendly Morning Words",
        cards: [
          { word: "smile", partOfSpeech: "verb / noun", pronunciation: "sm-eye-l", meaning: "A happy look on your face", exampleSentence: "I give my mom a big smile.", synonymOrRhyming: "Rhymes with: mile", emoji: "😊" },
          { word: "jump", partOfSpeech: "verb", pronunciation: "juh-mp", meaning: "To push up off the ground with your feet", exampleSentence: "Frogs jump high in the grass.", synonymOrRhyming: "Rhymes with: bump", emoji: "🦘" },
          { word: "bright", partOfSpeech: "adjective", pronunciation: "br-eye-t", meaning: "Shining with lots of light", exampleSentence: "The morning sun is bright.", synonymOrRhyming: "Rhymes with: light", emoji: "☀️" },
          { word: "friend", partOfSpeech: "noun", pronunciation: "fr-end", meaning: "Someone you like and play with", exampleSentence: "Ria is my best friend.", synonymOrRhyming: "Rhymes with: send", emoji: "🤝" },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "GRAMMAR",
      title: "Naming Words (Nouns) & Capital Letters",
      subtitle: "Spot people, places, animals, and things",
      difficultyTier: 1,
      estimatedMinutes: 6,
      xpReward: 25,
      orderIndex: 7,
      content: {
        ruleTitle: "What is a Naming Word (Noun)?",
        ruleSummary: "A naming word tells the name of a person, place, animal, or thing. Names of people always start with a Capital Letter!",
        examples: ["boy (person)", "school (place)", "tiger (animal)", "pencil (thing)"],
        questions: [
          { prompt: "Which word is an ANIMAL naming word?", options: ["run", "elephant", "blue", "under"], answer: "elephant", explanation: "An elephant is an animal, so it is a naming word (noun)." },
          { prompt: "Which name is written with the right capital letter?", options: ["sam", "Sam", "sAM", "saM"], answer: "Sam", explanation: "A person's name always starts with a capital letter." },
          { prompt: "Which word names a THING you can hold?", options: ["apple", "happy", "jump", "fast"], answer: "apple", explanation: "An apple is a thing you can hold and eat!" },
        ],
      },
    },
    {
      weekNumber: 3,
      topicType: "COMPREHENSION",
      title: "Ben's Lost Ball",
      subtitle: "Listen or read a short story and answer 3 easy questions",
      difficultyTier: 1,
      estimatedMinutes: 7,
      xpReward: 30,
      orderIndex: 8,
      content: {
        passageTitle: "Ben's Lost Ball",
        passageText: "Ben has a blue ball. He looks under his bed. The ball is not there. Then Ben looks behind the door. Hurray! There is his blue ball!",
        listenFirst: true,
        questions: [
          { question: "What color is Ben's ball?", options: ["Red", "Blue", "Green"], answer: "Blue", explanation: "The story says: 'Ben has a blue ball.'" },
          { question: "Where did Ben look first?", options: ["Under his bed", "In the kitchen", "Outside"], answer: "Under his bed", explanation: "First, he looked under his bed." },
          { question: "Where did Ben find the ball?", options: ["On a tree", "Behind the door", "In his bag"], answer: "Behind the door", explanation: "He found the ball behind the door!" },
        ],
      },
    },
    {
      weekNumber: 3,
      topicType: "SPELLING",
      title: "Home & Family Sight Spellings",
      subtitle: "Spell 4–5 letter family and home words",
      difficultyTier: 1,
      estimatedMinutes: 7,
      xpReward: 30,
      orderIndex: 1,
      content: {
        modeLabel: "Week 3 Home Spellings",
        allowTileUnscramble: true,
        requireFullTyping: false,
        words: [
          { word: "home", phoneticHint: "h - o - me", exampleSentence: "I feel safe at home.", missingPattern: "h _ m e", difficultyNote: "Magic silent 'e'" },
          { word: "milk", phoneticHint: "m - i - l - k", exampleSentence: "I drink warm milk.", missingPattern: "m _ l k", difficultyNote: "'lk' ending blend" },
          { word: "lamp", phoneticHint: "l - a - m - p", exampleSentence: "Turn on the bedside lamp.", missingPattern: "l a _ p", difficultyNote: "'mp' ending blend" },
          { word: "star", phoneticHint: "s - t - a - r", exampleSentence: "A tiny star twinkles at night.", missingPattern: "_ t a r", difficultyNote: "'st' + 'ar' sound" },
        ],
      },
    },
  ],

  2: [
    {
      weekNumber: 1,
      topicType: "SPELLING",
      title: "Magic Silent-E & Vowel Team Spellings",
      subtitle: "Master cake, bike, tree, and train with dictation",
      difficultyTier: 2,
      estimatedMinutes: 8,
      xpReward: 35,
      orderIndex: 1,
      content: {
        modeLabel: "Silent-E & Vowel Teams (ee / ai / oa)",
        allowTileUnscramble: true,
        requireFullTyping: false,
        words: [
          { word: "cake", phoneticHint: "c - a_e - k", exampleSentence: "We baked a chocolate cake for Grandma.", missingPattern: "c _ k e", difficultyNote: "Silent 'e' makes 'a' say its name" },
          { word: "train", phoneticHint: "t - r - ai - n", exampleSentence: "The fast train zoomed past the station.", missingPattern: "t r _ _ n", difficultyNote: "'ai' long A vowel team" },
          { word: "green", phoneticHint: "g - r - ee - n", exampleSentence: "Fresh green leaves grow on the branch.", missingPattern: "g r _ _ n", difficultyNote: "'ee' long E vowel team" },
          { word: "smile", phoneticHint: "s - m - i_e - l", exampleSentence: "Her warm smile cheered everyone up.", missingPattern: "s m _ l e", difficultyNote: "Silent 'e' long I" },
          { word: "cloud", phoneticHint: "c - l - ou - d", exampleSentence: "A fluffy white cloud floated by.", missingPattern: "c l _ _ d", difficultyNote: "'ou' diphthong sound" },
        ],
      },
    },
    {
      weekNumber: 1,
      topicType: "READING",
      title: "The Clever Little Sparrow",
      subtitle: "Read a 6-sentence short story clearly and smoothly",
      difficultyTier: 2,
      estimatedMinutes: 7,
      xpReward: 35,
      orderIndex: 2,
      content: {
        passageTitle: "The Clever Little Sparrow",
        passageText: "Every morning, a tiny sparrow visits Maya's balcony. Maya places a small bowl of cool water near the flowerpot. The sparrow drinks happily and chirps a sweet thank-you song. Soon, two more sparrows fly down to join the fun. Maya watches quietly from the window with a big grin.",
        targetWpm: 65,
        focusWords: ["sparrow", "balcony", "flowerpot", "quietly", "window"],
        expressionTips: "Pause briefly at commas (,) and let your voice sound cheerful when the sparrows chirp!",
      },
    },
    {
      weekNumber: 2,
      topicType: "CONVERSATION",
      title: "My Morning School Routine",
      subtitle: "Chat with Teacher Owl about how you get ready for school",
      difficultyTier: 2,
      estimatedMinutes: 8,
      xpReward: 40,
      orderIndex: 3,
      content: {
        scenarioTitle: "Morning Routine Chat",
        aiPersona: "Ollie the Owl",
        aiEmoji: "🦉",
        setting: "Classroom Morning Circle",
        maxTurns: 4,
        starterPrompts: ["Good morning Ollie! I wake up at seven.", "Hi! I eat breakfast before school."],
        dialogueGuide: [
          {
            aiLine: "Good morning! What time do you wake up on school days?",
            hintChips: ["I wake up at seven o'clock.", "I wake up early in the morning."],
            targetGrammarNote: "Full sentence with 'I wake up at ...'",
          },
          {
            aiLine: "Nice! What do you like to eat for breakfast?",
            hintChips: ["I eat toast and milk.", "I like eating fruit and eggs."],
            targetGrammarNote: "Use 'I eat ...' or 'I like eating ...'",
          },
          {
            aiLine: "Yum! How do you travel to school?",
            hintChips: ["I go to school by bus.", "My dad drops me off by car."],
            targetGrammarNote: "Use 'by bus / by car / on foot'",
          },
          {
            aiLine: "That sounds great! What is your favorite thing to do at school?",
            hintChips: ["I love drawing and reading.", "My favorite subject is English."],
            targetGrammarNote: "Express preferences clearly",
          },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "FILL_BLANKS",
      title: "In, On, Under & Pronouns",
      subtitle: "Choose the accurate position word or pronoun",
      difficultyTier: 2,
      estimatedMinutes: 7,
      xpReward: 30,
      orderIndex: 4,
      content: {
        instructions: "Read the sentence aloud and fill each blank with the best word.",
        typedOnly: false,
        items: [
          { sentenceBefore: "The sleepy kitten curled up ", sentenceAfter: " the warm blanket.", answer: "under", options: ["under", "over", "between", "at"], hint: "When something is covered by a blanket, it is...", grammarTip: "'Under' shows position below or beneath something." },
          { sentenceBefore: "Rohan and I are classmates. ", sentenceAfter: " sit next to each other.", answer: "We", options: ["He", "She", "We", "They"], hint: "'Rohan and I' includes yourself!", grammarTip: "Use 'We' when talking about yourself plus someone else." },
          { sentenceBefore: "Please put the storybooks ", sentenceAfter: " the wooden shelf.", answer: "on", options: ["in", "on", "under", "into"], hint: "Books rest on top of a flat shelf.", grammarTip: "'On' is used for surfaces." },
          { sentenceBefore: "Sara forgot ", sentenceAfter: " umbrella at home.", answer: "her", options: ["his", "her", "its", "their"], hint: "Sara is a girl.", grammarTip: "'Her' shows something belongs to a girl or woman." },
        ],
      },
    },
    {
      weekNumber: 4,
      topicType: "STORY_WRITING",
      title: "The Secret Treehouse",
      subtitle: "Write a 4-sentence guided story using Who, Where & What Happened",
      difficultyTier: 2,
      estimatedMinutes: 12,
      xpReward: 45,
      orderIndex: 5,
      content: {
        promptTitle: "Adventure in the Secret Treehouse",
        sceneEmoji: "🌳🪜🔭",
        storyPrompt: "Imagine you climb up a wooden ladder into a secret treehouse. Tell Who went with you, What was inside, and What fun game you played!",
        minWords: 25,
        maxWords: 60,
        wordBank: ["ladder", "treehouse", "telescope", "whisper", "cookies", "excited"],
        sentenceStarters: [
          "One sunny afternoon, my friend and I climbed...",
          "Inside the cozy treehouse, we found...",
          "Suddenly, we looked out the window and...",
        ],
        rubricTips: ["Write at least 4 complete sentences.", "Use describing words like cozy, tall, or wooden."],
        powerWordSuggestions: ["cozy", "giggled", "sparkling"],
      },
    },
    {
      weekNumber: 1,
      topicType: "VOCABULARY",
      title: "Action Verbs & Opposites",
      subtitle: "Expand your everyday vocabulary with examples & opposites",
      difficultyTier: 2,
      estimatedMinutes: 7,
      xpReward: 30,
      orderIndex: 6,
      content: {
        theme: "Lively Actions & Opposites",
        cards: [
          { word: "whisper", partOfSpeech: "verb", pronunciation: "wis-per", meaning: "To speak very softly using your breath", exampleSentence: "We whisper quietly inside the library.", synonymOrRhyming: "Opposite: shout", emoji: "🤫" },
          { word: "cheerful", partOfSpeech: "adjective", pronunciation: "cheer-ful", meaning: "Full of joy and bright energy", exampleSentence: "A cheerful song made everyone dance.", synonymOrRhyming: "Opposite: gloomy", emoji: "🌼" },
          { word: "hurry", partOfSpeech: "verb", pronunciation: "huh-ree", meaning: "To move or do something quickly", exampleSentence: "Let us hurry so we do not miss the bus.", synonymOrRhyming: "Opposite: dawdle", emoji: "🏃" },
          { word: "tiny", partOfSpeech: "adjective", pronunciation: "ty-nee", meaning: "Very, very small", exampleSentence: "A tiny ladybug landed on my thumb.", synonymOrRhyming: "Opposite: giant", emoji: "🐞" },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "GRAMMAR",
      title: "Pronouns & Action Verbs (is/am/are + -ing)",
      subtitle: "Match pronouns with the right doing words",
      difficultyTier: 2,
      estimatedMinutes: 7,
      xpReward: 30,
      orderIndex: 7,
      content: {
        ruleTitle: "Pronouns & Present Action",
        ruleSummary: "Pronouns like He, She, It, We, and They replace naming words. Match 'am' with I, 'is' with He/She/It, and 'are' with We/You/They.",
        examples: ["I am reading.", "She is painting.", "They are singing."],
        questions: [
          { prompt: "Which sentence is completely correct?", options: ["They is running fast.", "They are running fast.", "They am running fast."], answer: "They are running fast.", explanation: "'They' is plural, so it always pairs with 'are'." },
          { prompt: "Replace 'The red kite' with a pronoun: 'The red kite flew high.'", options: ["He", "It", "We"], answer: "It", explanation: "A kite is a thing, so we use 'It'." },
          { prompt: "Pick the doing word (verb) in: 'Leo kicks the shiny soccer ball.'", options: ["shiny", "kicks", "soccer"], answer: "kicks", explanation: "'Kicks' shows the action Leo is doing." },
        ],
      },
    },
    {
      weekNumber: 3,
      topicType: "COMPREHENSION",
      title: "A Trip to the Fruit Market",
      subtitle: "Read or listen carefully and answer 4 detail questions",
      difficultyTier: 2,
      estimatedMinutes: 8,
      xpReward: 35,
      orderIndex: 8,
      content: {
        passageTitle: "A Trip to the Fruit Market",
        passageText: "On Saturday morning, Kabir went to the fruit market with his grandfather. The stalls were bursting with bright colors. Kabir picked four sweet mangoes and a bunch of purple grapes. His grandfather bought crispy green apples for making warm apple pie at home.",
        listenFirst: false,
        questions: [
          { question: "Who did Kabir go to the market with?", options: ["His cousin", "His grandfather", "His teacher"], answer: "His grandfather", explanation: "Kabir went with his grandfather on Saturday morning." },
          { question: "How many mangoes did Kabir pick?", options: ["Two", "Four", "Six"], answer: "Four", explanation: "The passage says he picked four sweet mangoes." },
          { question: "Why did Grandfather buy green apples?", options: ["To make apple pie", "To feed a horse", "To paint them"], answer: "To make apple pie", explanation: "He bought them for making warm apple pie at home." },
        ],
      },
    },
  ],

  3: [
    {
      weekNumber: 1,
      topicType: "SPELLING",
      title: "Compound Words & -ing/-ed Suffix Spellings",
      subtitle: "Master double consonants and compound spellings",
      difficultyTier: 3,
      estimatedMinutes: 9,
      xpReward: 40,
      orderIndex: 1,
      content: {
        modeLabel: "Compound Words & Suffix Rules",
        allowTileUnscramble: true,
        requireFullTyping: true,
        words: [
          { word: "sunshine", phoneticHint: "sun + shine", exampleSentence: "Golden sunshine filled the whole classroom.", missingPattern: "s u n _ _ i n e", difficultyNote: "Compound word: sun + shine" },
          { word: "hopping", phoneticHint: "hop + p + ing", exampleSentence: "The rabbit kept hopping across the lawn.", missingPattern: "h o _ _ i n g", difficultyNote: "Double the 'p' before adding -ing" },
          { word: "backpack", phoneticHint: "back + pack", exampleSentence: "Check your backpack before leaving.", missingPattern: "b a c k _ _ c k", difficultyNote: "Compound word: back + pack" },
          { word: "smiling", phoneticHint: "smile - e + ing", exampleSentence: "Everyone was smiling in the class photo.", missingPattern: "s m i l _ _ g", difficultyNote: "Drop silent 'e' before adding -ing" },
          { word: "planned", phoneticHint: "plan + n + ed", exampleSentence: "We planned a surprise picnic for Sunday.", missingPattern: "p l a _ _ e d", difficultyNote: "Double the 'n' before adding -ed" },
        ],
      },
    },
    {
      weekNumber: 1,
      topicType: "READING",
      title: "The Mystery of the Whispering Pine",
      subtitle: "Practice expressive reading with dialogue and punctuation",
      difficultyTier: 3,
      estimatedMinutes: 8,
      xpReward: 40,
      orderIndex: 2,
      content: {
        passageTitle: "The Mystery of the Whispering Pine",
        passageText: "Every afternoon, wind swept across the hillside and made the old pine tree hum like a gentle flute. \"Listen closely!\" whispered Tara to her younger brother, Aarav. \"Does it sound like the tree is telling a story?\" Aarav tilted his head and smiled. Together, they sat beneath the cool shade and invented tales about brave explorers and hidden treasure.",
        targetWpm: 85,
        focusWords: ["whispered", "beneath", "explorers", "treasure", "afternoon"],
        expressionTips: "Change your voice slightly for Tara's dialogue, and slow down on 'Listen closely!'",
      },
    },
    {
      weekNumber: 2,
      topicType: "CONVERSATION",
      title: "Shopping at the Book & Toy Fair",
      subtitle: "Role-play asking prices, comparing items & speaking politely",
      difficultyTier: 3,
      estimatedMinutes: 9,
      xpReward: 45,
      orderIndex: 3,
      content: {
        scenarioTitle: "At the Book & Toy Fair",
        aiPersona: "Maya the Bookseller",
        aiEmoji: "📚",
        setting: "Town Book Fair Stall",
        maxTurns: 4,
        starterPrompts: ["Excuse me, what kind of books do you have?", "Hello! I am looking for an adventure story."],
        dialogueGuide: [
          {
            aiLine: "Welcome to Wonder Books! Are you looking for a comic, an animal story, or a puzzle book today?",
            hintChips: ["I would like an animal story, please.", "Could you show me a puzzle book?"],
            targetGrammarNote: "Use polite phrases: 'I would like...' or 'Could you...'",
          },
          {
            aiLine: "Great choice! Here are two colorful books. Do you prefer shorter chapters or lots of illustrations?",
            hintChips: ["I prefer books with lots of illustrations.", "I like shorter chapters because they are exciting."],
            targetGrammarNote: "Explain preference using 'because'",
          },
          {
            aiLine: "This mystery adventure costs five stars! Would you like me to wrap it as a gift or put it in a bag?",
            hintChips: ["Please put it in a bag, thank you!", "Could you wrap it for my friend?"],
            targetGrammarNote: "Polite request with 'Please' / 'Thank you'",
          },
          {
            aiLine: "Here you go! Tell me, what makes a story really exciting for you?",
            hintChips: ["I enjoy stories with clever characters.", "I love funny surprises at the end."],
            targetGrammarNote: "Give a clear opinion sentence",
          },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "FILL_BLANKS",
      title: "Past Tense, Was/Were & Adjectives",
      subtitle: "Complete sentences with past-time verbs and rich adjectives",
      difficultyTier: 3,
      estimatedMinutes: 8,
      xpReward: 35,
      orderIndex: 4,
      content: {
        instructions: "Read carefully for time clues like 'yesterday' or 'last week' before picking your answer.",
        typedOnly: false,
        items: [
          { sentenceBefore: "Yesterday, our entire class ", sentenceAfter: " the science museum.", answer: "visited", options: ["visit", "visited", "visiting", "visits"], hint: "'Yesterday' tells us the action already happened.", grammarTip: "Regular past tense verbs add -ed." },
          { sentenceBefore: "The two puppies ", sentenceAfter: " chasing butterflies all morning.", answer: "were", options: ["was", "were", "is", "are"], hint: "Two puppies (plural) + past time.", grammarTip: "Use 'were' with plural nouns in the past." },
          { sentenceBefore: "A ", sentenceAfter: " rainbow stretched across the sky after the rain.", answer: "colorful", options: ["color", "colorful", "colorfully", "coloring"], hint: "We need a describing word (adjective) for 'rainbow'.", grammarTip: "Adjectives describe nouns." },
          { sentenceBefore: "She ", sentenceAfter: " her favorite blue jacket because it was chilly.", answer: "wore", options: ["wear", "wore", "wearing", "wears"], hint: "Past tense of 'wear' is irregular!", grammarTip: "'Wore' is the past tense of 'wear'." },
        ],
      },
    },
    {
      weekNumber: 4,
      topicType: "STORY_WRITING",
      title: "Lost in the Toy Museum",
      subtitle: "Plan Beginning, Middle, and End in a 1-paragraph story",
      difficultyTier: 3,
      estimatedMinutes: 14,
      xpReward: 50,
      orderIndex: 5,
      content: {
        promptTitle: "The Night the Toys Woke Up",
        sceneEmoji: "🤖🚂🧸",
        storyPrompt: "Write a 1-paragraph story (Beginning, Middle, End) about visiting a toy museum where one toy suddenly winks and starts talking to you!",
        minWords: 50,
        maxWords: 95,
        wordBank: ["museum", "astonished", "tiptoed", "clockwork", "giggled", "promise"],
        sentenceStarters: [
          "Beginning: As the museum bell chimed five, I noticed...",
          "Middle: Suddenly, the wooden train...",
          "End: Before leaving, I promised...",
        ],
        rubricTips: ["Include a clear Beginning, Middle, and End.", "Use at least 2 past tense verbs and 2 adjectives."],
        powerWordSuggestions: ["astonished", "sparkled", "whispered"],
      },
    },
    {
      weekNumber: 1,
      topicType: "VOCABULARY",
      title: "Synonyms, Antonyms & Root Words",
      subtitle: "Upgrade common words with richer Class 3 vocabulary",
      difficultyTier: 3,
      estimatedMinutes: 8,
      xpReward: 35,
      orderIndex: 6,
      content: {
        theme: "Word Power Upgrades",
        cards: [
          { word: "enormous", partOfSpeech: "adjective", pronunciation: "ih-nor-mus", meaning: "Extremely large in size", exampleSentence: "An enormous dinosaur skeleton stood in the hall.", synonymOrRhyming: "Synonym: huge | Antonym: tiny", emoji: "🦕" },
          { word: "curious", partOfSpeech: "adjective", pronunciation: "kyoo-ree-us", meaning: "Eager to know or learn something new", exampleSentence: "The curious child asked ten questions about stars.", synonymOrRhyming: "Synonym: inquisitive", emoji: "🔍" },
          { word: "discover", partOfSpeech: "verb", pronunciation: "dis-kuh-ver", meaning: "To find something for the first time", exampleSentence: "Explorers hope to discover hidden caves.", synonymOrRhyming: "Synonym: uncover | Antonym: hide", emoji: "🗺️" },
          { word: "courage", partOfSpeech: "noun", pronunciation: "kur-ij", meaning: "Bravery when facing something scary or hard", exampleSentence: "It took courage to speak on stage.", synonymOrRhyming: "Synonym: bravery", emoji: "🦁" },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "GRAMMAR",
      title: "Simple Present, Past & Future Tenses",
      subtitle: "Spot time clues and pick the accurate verb tense",
      difficultyTier: 3,
      estimatedMinutes: 8,
      xpReward: 35,
      orderIndex: 7,
      content: {
        ruleTitle: "Time Travel with Verb Tenses",
        ruleSummary: "Verbs show WHEN an action happens: Present (every day / now), Past (yesterday / -ed), or Future (tomorrow / will + verb).",
        examples: ["Every day I read.", "Yesterday I read a comic.", "Tomorrow I will read a novel."],
        questions: [
          { prompt: "Choose the FUTURE tense sentence:", options: ["Meera baked bread.", "Meera will bake bread tomorrow.", "Meera bakes bread every Sunday."], answer: "Meera will bake bread tomorrow.", explanation: "'Will + verb' and 'tomorrow' indicate future tense." },
          { prompt: "Fix the verb: 'Last night, we ____ a shooting star.'", options: ["see", "saw", "will see"], answer: "saw", explanation: "'Last night' is in the past, and the past tense of 'see' is 'saw'." },
          { prompt: "Which word should end with a question mark (?)?", options: ["I like mangoes", "Where is my notebook", "Open the door"], answer: "Where is my notebook", explanation: "'Where' asks a question, so it needs a question mark (?)." },
        ],
      },
    },
    {
      weekNumber: 3,
      topicType: "COMPREHENSION",
      title: "How Bees Make Sweet Honey",
      subtitle: "Read a science mini-article and answer Who/Why/How questions",
      difficultyTier: 3,
      estimatedMinutes: 9,
      xpReward: 40,
      orderIndex: 8,
      content: {
        passageTitle: "Busy Bees in the Hive",
        passageText: "Honeybees work together like a well-organized team. Worker bees fly from flower to flower collecting sweet liquid called nectar. They carry the nectar back to their wax honeycomb. Inside the hive, bees fan their wings rapidly to dry the nectar until it turns into thick, golden honey. One beehive can hold thousands of bees, and every bee has an important job!",
        listenFirst: false,
        questions: [
          { question: "What sweet liquid do worker bees collect from flowers?", options: ["Dew", "Nectar", "Sap"], answer: "Nectar", explanation: "Worker bees collect sweet liquid called nectar." },
          { question: "Why do bees fan their wings inside the hive?", options: ["To cool down the flowers", "To dry the nectar into honey", "To chase away birds"], answer: "To dry the nectar into honey", explanation: "Fanning dries the nectar until it turns into thick honey." },
          { question: "What is the main idea of this passage?", options: ["Bees sting people", "Bees work as a team to make honey", "Flowers need rain"], answer: "Bees work as a team to make honey", explanation: "The whole passage explains how bees cooperate to produce honey." },
        ],
      },
    },
  ],

  4: [
    {
      weekNumber: 1,
      topicType: "SPELLING",
      title: "Homophones & Multi-Syllable Spellings",
      subtitle: "Distinguish there/their, prefixes & 3-syllable words",
      difficultyTier: 4,
      estimatedMinutes: 10,
      xpReward: 45,
      orderIndex: 1,
      content: {
        modeLabel: "Homophones & Prefixes/Suffixes",
        allowTileUnscramble: false,
        requireFullTyping: true,
        words: [
          { word: "beautiful", phoneticHint: "beau - ti - ful", exampleSentence: "We watched a beautiful sunset over the hills.", missingPattern: "b e a _ _ i f u l", difficultyNote: "Watch 'eau' + single 'l' in -ful" },
          { word: "unhappy", phoneticHint: "un + happy", exampleSentence: "The puppy looked unhappy in the rain.", missingPattern: "u n _ _ p p y", difficultyNote: "Prefix 'un-' means 'not'" },
          { word: "knowledge", phoneticHint: "know + ledge", exampleSentence: "Reading daily builds strong knowledge.", missingPattern: "_ n o w l e d g e", difficultyNote: "Silent 'k' and '-dge'" },
          { word: "different", phoneticHint: "dif - fer - ent", exampleSentence: "Every snowflake has a different shape.", missingPattern: "d i _ _ e r e n t", difficultyNote: "Double 'f', ends with '-ent'" },
          { word: "weather", phoneticHint: "wea - ther", exampleSentence: "Check the weather forecast before camping.", missingPattern: "w _ _ t h e r", difficultyNote: "Homophone of 'whether'" },
        ],
      },
    },
    {
      weekNumber: 1,
      topicType: "READING",
      title: "The Lighthouse Keeper's Lantern",
      subtitle: "Read a descriptive 2-paragraph story with clear pacing",
      difficultyTier: 4,
      estimatedMinutes: 9,
      xpReward: 45,
      orderIndex: 2,
      content: {
        passageTitle: "The Lighthouse Keeper's Lantern",
        passageText: "High above the crashing ocean waves stood a tall, whitewashed lighthouse. Every evening before twilight, Captain Ravi climbed the spiral staircase to polish the giant glass lens. Its golden beam swept across the dark water, guiding fishing boats safely toward the harbor. One stormy Tuesday, thick fog rolled in like a gray curtain. Captain Ravi sounded the deep foghorn steadily until every vessel anchored peacefully by dawn.",
        targetWpm: 105,
        focusWords: ["whitewashed", "twilight", "staircase", "harbor", "steadily", "anchored"],
        expressionTips: "Emphasize descriptive words like 'crashing', 'spiral', and 'steadily' to paint the scene!",
      },
    },
    {
      weekNumber: 2,
      topicType: "CONVERSATION",
      title: "Planning a Class Science Project",
      subtitle: "Practice explaining reasons, agreeing politely & asking follow-ups",
      difficultyTier: 4,
      estimatedMinutes: 10,
      xpReward: 50,
      orderIndex: 3,
      content: {
        scenarioTitle: "Science Fair Teamwork",
        aiPersona: "Leo (Team Partner)",
        aiEmoji: "🔬",
        setting: "School Makerspace Lab",
        maxTurns: 5,
        starterPrompts: ["Hi Leo! Should we build a solar oven or a water filter?", "I have an idea for our science fair project."],
        dialogueGuide: [
          {
            aiLine: "Hey partner! We need to pick our science fair project today. What topic excites you most and why?",
            hintChips: ["I think a water filter is exciting because it helps people.", "Let's build a volcano model because it looks dramatic."],
            targetGrammarNote: "Support your idea using 'because'",
          },
          {
            aiLine: "Ooh, I like that reasoning! What materials will we need to collect from home?",
            hintChips: ["We will need plastic bottles, sand, and pebbles.", "First, we should gather cardboard and foil."],
            targetGrammarNote: "List items clearly with commas",
          },
          {
            aiLine: "Got it. Suppose our first test doesn't work perfectly—what should we do?",
            hintChips: ["We should observe what went wrong and test again.", "We can ask our teacher for one helpful hint."],
            targetGrammarNote: "Use 'We can...' / 'We should...'",
          },
          {
            aiLine: "Smart thinking! How would you explain our project to a visitor in two sentences?",
            hintChips: ["Our model shows how clean water is filtered step by step.", "We designed this to solve a real-world problem."],
            targetGrammarNote: "Summarize clearly and confidently",
          },
          {
            aiLine: "That explanation is crystal clear! Which part do you want to present on stage?",
            hintChips: ["I would love to demonstrate how the experiment works!", "I can introduce the problem and welcome the judges."],
            targetGrammarNote: "Use polite future intention",
          },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "FILL_BLANKS",
      title: "Conjunctions, Adverbs & Homophones",
      subtitle: "Type or select exact grammar words for Class 4 passages",
      difficultyTier: 4,
      estimatedMinutes: 9,
      xpReward: 40,
      orderIndex: 4,
      content: {
        instructions: "Type the exact missing word (watch spelling and homophones!).",
        typedOnly: true,
        items: [
          { sentenceBefore: "Meera finished her homework early ", sentenceAfter: " she could practice painting.", answer: "so", hint: "Connects a reason and result (because / so / although).", grammarTip: "'So' introduces the result or purpose." },
          { sentenceBefore: "The children cheered ", sentenceAfter: " when their team scored the winning goal.", answer: "loudly", hint: "Adverb form of 'loud'.", grammarTip: "Adverbs ending in -ly describe how an action happened." },
          { sentenceBefore: "The students placed ", sentenceAfter: " backpacks neatly in a row.", answer: "their", hint: "Belonging to them (there / their / they're).", grammarTip: "'Their' shows ownership." },
          { sentenceBefore: " ", sentenceAfter: " it started drizzling, the runners kept sprinting toward the finish line.", answer: "Although", hint: "Contrast word meaning 'even though'.", grammarTip: "'Although' joins two contrasting ideas." },
        ],
      },
    },
    {
      weekNumber: 3,
      topicType: "STORY_WRITING",
      title: "The Clock That Ran Backward",
      subtitle: "Write a descriptive multi-paragraph story (90–140 words)",
      difficultyTier: 4,
      estimatedMinutes: 15,
      xpReward: 55,
      orderIndex: 5,
      content: {
        promptTitle: "The Mysterious Brass Clock",
        sceneEmoji: "🕰️✨🌀",
        storyPrompt: "While cleaning the attic, you find an antique brass clock whose hands spin backward! Write a vivid 2-paragraph story describing what happens when you wind it up.",
        minWords: 90,
        maxWords: 150,
        wordBank: ["antique", "mysterious", "chimed", "swirled", "astonishing", "vanished"],
        sentenceStarters: [
          "Paragraph 1 (Setting & Discovery): Tucked behind dusty trunks in the attic sat...",
          "Paragraph 2 (Adventure & Resolution): The moment I turned the tiny key...",
        ],
        rubricTips: ["Use sensory details (sight, sound, feeling).", "Include conjunctions like 'although', 'because', or 'meanwhile'."],
        powerWordSuggestions: ["shimmered", "echoed", "determined"],
      },
    },
    {
      weekNumber: 1,
      topicType: "VOCABULARY",
      title: "Prefixes, Suffixes & Vivid Verbs",
      subtitle: "Decode bigger words by spotting prefixes and suffixes",
      difficultyTier: 4,
      estimatedMinutes: 8,
      xpReward: 40,
      orderIndex: 6,
      content: {
        theme: "Word Roots & Vivid Expression",
        cards: [
          { word: "predict", partOfSpeech: "verb", pronunciation: "pree-dikt", meaning: "To guess what will happen in the future using clues", exampleSentence: "Scientists predict tomorrow's storm using radar.", synonymOrRhyming: "Prefix 'pre-' = before", emoji: "🔮" },
          { word: "gratefully", partOfSpeech: "adverb", pronunciation: "grayt-ful-ee", meaning: "In a thankful and appreciative way", exampleSentence: "She accepted the warm tea gratefully.", synonymOrRhyming: "Root: grateful + -ly", emoji: "🙏" },
          { word: "fragile", partOfSpeech: "adjective", pronunciation: "fraj-uhl", meaning: "Easily broken or damaged", exampleSentence: "Handle the glass sculpture carefully because it is fragile.", synonymOrRhyming: "Synonym: delicate", emoji: "🏺" },
          { word: "reluctant", partOfSpeech: "adjective", pronunciation: "ri-luk-tunt", meaning: "Unwilling or hesitant to do something", exampleSentence: "He was reluctant to jump into the cold pool.", synonymOrRhyming: "Antonym: eager", emoji: "🐢" },
        ],
      },
    },
    {
      weekNumber: 1,
      topicType: "GRAMMAR",
      title: "Degrees of Comparison & Conjunctions",
      subtitle: "Compare things accurately with -er/-est and more/most",
      difficultyTier: 4,
      estimatedMinutes: 8,
      xpReward: 40,
      orderIndex: 7,
      content: {
        ruleTitle: "Adjectives in Comparison & Linking Ideas",
        ruleSummary: "Use '-er' / 'more' when comparing two things, and '-est' / 'most' when comparing three or more. Never combine 'more' + '-er' together!",
        examples: ["fast → faster → fastest", "careful → more careful → most careful", "good → better → best"],
        questions: [
          { prompt: "Choose the grammatically correct sentence:", options: ["This puzzle is more easier than the last one.", "This puzzle is easier than the last one.", "This puzzle is easiest than the last one."], answer: "This puzzle is easier than the last one.", explanation: "Never use 'more' and '-er' together; 'easier' compares two puzzles." },
          { prompt: "Pick the best conjunction: 'I wanted to cycle, ____ the tire was flat.'", options: ["and", "but", "so"], answer: "but", explanation: "'But' shows contrast between wanting to cycle and having a flat tire." },
          { prompt: "Complete: 'Mount Everest is the ____ peak in the world.'", options: ["high", "higher", "highest"], answer: "highest", explanation: "Comparing all peaks in the world uses the superlative '-est'." },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "COMPREHENSION",
      title: "Why Do Fireflies Glow?",
      subtitle: "Read closely for inference, cause-and-effect & word meaning",
      difficultyTier: 4,
      estimatedMinutes: 10,
      xpReward: 45,
      orderIndex: 8,
      content: {
        passageTitle: "Living Lanterns of the Meadow",
        passageText: "On humid summer evenings, meadows sparkle with tiny yellow-green flashes. Unlike a hot lightbulb, a firefly's glow produces almost no heat—scientists call this 'cold light' or bioluminescence. Fireflies mix a special chemical inside their lower abdomen with oxygen to create light. They blink in unique patterns to signal friends and to warn hungry frogs that they taste bitter!",
        listenFirst: false,
        questions: [
          { question: "Why do scientists call a firefly's glow 'cold light'?", options: ["Because fireflies live in snow", "Because it gives off almost no heat", "Because it only shines in winter"], answer: "Because it gives off almost no heat", explanation: "Unlike a hot lightbulb, bioluminescence produces almost no heat." },
          { question: "What are TWO reasons fireflies blink in patterns?", options: ["To warm up and sleep", "To signal friends and warn predators", "To find nectar and water"], answer: "To signal friends and warn predators", explanation: "The text explains they signal friends and warn hungry frogs." },
          { question: "Based on the text, what does 'unique' most nearly mean?", options: ["One of a kind / special", "Dangerous", "Invisible"], answer: "One of a kind / special", explanation: "Each species has its own special blinking pattern." },
        ],
      },
    },
  ],

  5: [
    {
      weekNumber: 1,
      topicType: "SPELLING",
      title: "Silent Letters & Academic Vocabulary Spellings",
      subtitle: "Master tricky irregular spellings and advanced patterns",
      difficultyTier: 5,
      estimatedMinutes: 10,
      xpReward: 50,
      orderIndex: 1,
      content: {
        modeLabel: "Silent Letters, Double Consonants & Academic Words",
        allowTileUnscramble: false,
        requireFullTyping: true,
        words: [
          { word: "rhythm", phoneticHint: "rhy - thm", exampleSentence: "The drummer kept a steady rhythm throughout the concert.", missingPattern: "r h _ t h _", difficultyNote: "No standard vowels—'y' acts as vowel!" },
          { word: "island", phoneticHint: "i(s) - land", exampleSentence: "Lush palm trees surrounded the peaceful island.", missingPattern: "i _ l a n d", difficultyNote: "Silent 's' in island" },
          { word: "environment", phoneticHint: "en - vi - ron - ment", exampleSentence: "Planting native trees protects our environment.", missingPattern: "e n v i _ _ n m e n t", difficultyNote: "Don't drop the silent 'n' in 'viron'!" },
          { word: "curiosity", phoneticHint: "cu - ri - os - i - ty", exampleSentence: "Her endless curiosity led to an amazing invention.", missingPattern: "c u r i _ _ i t y", difficultyNote: "Notice 'curious' loses 'u' before '-ity'" },
          { word: "necessary", phoneticHint: "nec - es - sary", exampleSentence: "Drinking clean water is necessary for good health.", missingPattern: "n e _ e _ _ a r y", difficultyNote: "One 'c' (collar), two 's' (sleeves)!" },
        ],
      },
    },
    {
      weekNumber: 1,
      topicType: "READING",
      title: "The Girl Who Mapped the Wind",
      subtitle: "Deliver fluent, expressive narration with complex vocabulary",
      difficultyTier: 5,
      estimatedMinutes: 10,
      xpReward: 50,
      orderIndex: 2,
      content: {
        passageTitle: "The Girl Who Mapped the Wind",
        passageText: "Long before weather satellites orbited our planet, twelve-year-old Ananya kept a tattered leather notebook filled with wind sketches. Every dusk, she climbed onto her rooftop, released a ribbon of silk, and recorded how fiercely the monsoon gusts tugged it westward. Neighbors chuckled at her rooftop experiments until the autumn afternoon she noticed the wind suddenly swirling counterclockwise. Warning the village fishermen hours before the gale struck, Ananya proved that patient observation could be just as powerful as any grand instrument.",
        targetWpm: 125,
        focusWords: ["satellites", "counterclockwise", "experiments", "observation", "instrument"],
        expressionTips: "Vary your pace: build tension during 'hours before the gale struck' and land the final sentence with confident authority.",
      },
    },
    {
      weekNumber: 2,
      topicType: "CONVERSATION",
      title: "Mini-Debate: Should Homework Be Shorter?",
      subtitle: "Defend your opinion with reasons, examples & respectful counterpoints",
      difficultyTier: 5,
      estimatedMinutes: 12,
      xpReward: 55,
      orderIndex: 3,
      content: {
        scenarioTitle: "Student Council Debate",
        aiPersona: "Coach Zara",
        aiEmoji: "🎙️",
        setting: "School Debate Studio",
        maxTurns: 5,
        starterPrompts: ["In my opinion, homework should focus on quality rather than quantity.", "I believe students need time for both study and outdoor play."],
        dialogueGuide: [
          {
            aiLine: "Welcome to the Student Council microphone! Today's motion is: 'Students in Classes 1 to 5 should have 20 minutes or less of homework.' What is your stance and why?",
            hintChips: ["I strongly agree because children also need rest and play.", "I partly disagree because practice builds confidence."],
            targetGrammarNote: "State your stance clearly with 'I believe...' or 'In my opinion...'",
          },
          {
            aiLine: "That's a thoughtful opening point. Can you give one real-life example from your own week to support it?",
            hintChips: ["For example, after football practice I barely have time to read.", "For instance, practicing five spelling words daily helps more than three worksheets."],
            targetGrammarNote: "Use transition phrases: 'For example...' / 'For instance...'",
          },
          {
            aiLine: "Interesting! Some parents argue that without homework, students might forget lessons over the weekend. How would you respond to them?",
            hintChips: ["I understand their concern, however fun reading at home also helps.", "That is true, yet short 10-minute quests work better than long sheets."],
            targetGrammarNote: "Acknowledge & counter politely using 'however' or 'on the other hand'",
          },
          {
            aiLine: "Very persuasive! What kind of creative activity should replace extra worksheets?",
            hintChips: ["Students could practice speaking or write short stories instead.", "Reading aloud with family would be much more engaging."],
            targetGrammarNote: "Use modal verbs: 'could' / 'would' / 'should'",
          },
          {
            aiLine: "Excellent debating! Give us a strong one-sentence conclusion for the council.",
            hintChips: ["In conclusion, balanced learning keeps students curious and energized.", "To summarize, smarter practice beats endless homework every time."],
            targetGrammarNote: "Finish with 'In conclusion...' or 'To summarize...'",
          },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "FILL_BLANKS",
      title: "Complex Clauses, Modals & Idiom Cloze",
      subtitle: "Type precise connectors, modals, and idioms in context",
      difficultyTier: 5,
      estimatedMinutes: 10,
      xpReward: 45,
      orderIndex: 4,
      content: {
        instructions: "Read the full context carefully and type the exact missing word.",
        typedOnly: true,
        items: [
          { sentenceBefore: "Even though the mountain trail looked steep, the hikers refused to ", sentenceAfter: " up.", answer: "give", hint: "Phrasal verb meaning 'quit' (____ up).", grammarTip: "'Give up' is a common phrasal verb meaning to stop trying." },
          { sentenceBefore: "You ", sentenceAfter: " always double-check your sources before sharing news online.", answer: "should", hint: "Modal verb used for good advice.", grammarTip: "Modal verbs ('should', 'must', 'might') express advice or possibility." },
          { sentenceBefore: "The science quiz was a ", sentenceAfter: " of cake because we had revised every topic!", answer: "piece", hint: "Idiom meaning 'very easy' (a ____ of cake).", grammarTip: "'A piece of cake' is an idiom meaning effortless." },
          { sentenceBefore: "Neither the heavy rain ", sentenceAfter: " the chilly wind stopped the marathon runners.", answer: "nor", hint: "Pairs with 'Neither' (Neither ... ____).", grammarTip: "'Neither' always pairs with 'nor'." },
        ],
      },
    },
    {
      weekNumber: 3,
      topicType: "STORY_WRITING",
      title: "The Message Inside the Time Capsule",
      subtitle: "Craft a 140–220 word story with dialogue, conflict & Power Words",
      difficultyTier: 5,
      estimatedMinutes: 18,
      xpReward: 65,
      orderIndex: 5,
      content: {
        promptTitle: "50 Years Beneath the Banyan Tree",
        sceneEmoji: "⏳📜🌳",
        storyPrompt: "While planting saplings in the school courtyard, your team unearths a sealed metal box buried in 1976. Write a compelling story (with at least one line of dialogue, a surprise conflict, and vivid imagery) about what is inside and how you solve its clue!",
        minWords: 140,
        maxWords: 230,
        wordBank: ["unearth", "corroded", "parchment", "decipher", "astonishment", "legacy"],
        sentenceStarters: [
          "Hook: Beneath the twisted roots of the old banyan tree, my shovel struck something metallic.",
          "Dialogue: \"Look at the date engraved on the lid!\" gasped...",
          "Climax & Resolution: Once we deciphered the final riddle...",
        ],
        rubricTips: [
          "Include properly punctuated direct speech (\"...\").",
          "Build suspense before revealing the mystery.",
          "Use at least 3 Power Words or an idiom.",
        ],
        powerWordSuggestions: ["corroded", "decipher", "triumphant"],
      },
    },
    {
      weekNumber: 1,
      topicType: "VOCABULARY",
      title: "Idioms, Similes & Academic Power Words",
      subtitle: "Master figurative language and formal expressions",
      difficultyTier: 5,
      estimatedMinutes: 9,
      xpReward: 45,
      orderIndex: 6,
      content: {
        theme: "Figurative & Academic Mastery",
        cards: [
          { word: "perseverance", partOfSpeech: "noun", pronunciation: "pur-suh-veer-uns", meaning: "Continuing steadily even when a task is difficult", exampleSentence: "Through sheer perseverance, she mastered fluent public speaking.", synonymOrRhyming: "Synonym: determination", emoji: "⛰️" },
          { word: "break the ice", partOfSpeech: "idiom", pronunciation: "brayk thuh ays", meaning: "To say or do something friendly so strangers feel comfortable", exampleSentence: "Our teacher told a joke to break the ice on day one.", synonymOrRhyming: "Figurative idiom", emoji: "🧊" },
          { word: "eloquent", partOfSpeech: "adjective", pronunciation: "el-uh-kwunt", meaning: "Fluent, graceful, and persuasive in speaking or writing", exampleSentence: "The fifth grader gave an eloquent speech on saving rivers.", synonymOrRhyming: "Synonym: articulate", emoji: "🎤" },
          { word: "meticulous", partOfSpeech: "adjective", pronunciation: "muh-tik-yuh-lus", meaning: "Showing great attention to tiny details", exampleSentence: "Her meticulous notes helped the whole study group.", synonymOrRhyming: "Antonym: careless", emoji: "📐" },
        ],
      },
    },
    {
      weekNumber: 1,
      topicType: "GRAMMAR",
      title: "Direct Speech Punctuation, Clauses & Active/Passive",
      subtitle: "Polish advanced Class 5 sentence structure",
      difficultyTier: 5,
      estimatedMinutes: 9,
      xpReward: 45,
      orderIndex: 7,
      content: {
        ruleTitle: "Quotation Marks & Active vs. Passive Voice",
        ruleSummary: "Place punctuation inside quotation marks for direct speech. In Active voice, the subject does the action; in Passive voice, the subject receives the action.",
        examples: [
          "\"We won the trophy!\" cheered Rhea.",
          "Active: The chef baked the bread.",
          "Passive: The bread was baked by the chef.",
        ],
        questions: [
          { prompt: "Which direct speech sentence is punctuated accurately?", options: ["\"Look out\" shouted Kabir!", "\"Look out!\" shouted Kabir.", "\"Look out! shouted Kabir\"."], answer: "\"Look out!\" shouted Kabir.", explanation: "The exclamation mark belongs inside the closing quotation mark." },
          { prompt: "Identify the PASSIVE voice sentence:", options: ["Maya painted a mural.", "A mural was painted by Maya.", "Maya is painting a mural."], answer: "A mural was painted by Maya.", explanation: "'A mural' receives the action ('was painted by Maya')." },
          { prompt: "Choose the sentence with a dependent clause:", options: ["The bell rang loudly.", "Because the bell rang, the students lined up.", "Students lined up quickly."], answer: "Because the bell rang, the students lined up.", explanation: "'Because the bell rang' is a dependent clause joined to the main clause." },
        ],
      },
    },
    {
      weekNumber: 2,
      topicType: "COMPREHENSION",
      title: "How Libraries Changed History",
      subtitle: "Analyze inference, author's purpose & figurative phrasing",
      difficultyTier: 5,
      estimatedMinutes: 11,
      xpReward: 50,
      orderIndex: 8,
      content: {
        passageTitle: "Guardians of Shared Knowledge",
        passageText: "Thousands of years ago, books were rare treasures copied laboriously by hand onto clay tablets or delicate papyrus scrolls. Only royalty or wealthy scholars could afford them. When ancient cities built public libraries—such as the famed Library of Alexandria—ordinary citizens gained access to astronomy, poetry, and medicine for the first time. Today's community libraries carry forward that timeless mission: ensuring that curiosity is never limited by someone's wallet.",
        listenFirst: false,
        questions: [
          { question: "Why were books rare thousands of years ago?", options: ["People disliked reading", "Each copy had to be written slowly by hand", "Libraries burned every year"], answer: "Each copy had to be written slowly by hand", explanation: "Books were copied laboriously by hand onto clay or papyrus." },
          { question: "What does 'ensuring that curiosity is never limited by someone's wallet' mean?", options: ["Books should be very expensive", "Anyone can learn regardless of how much money they have", "Libraries only sell wallets"], answer: "Anyone can learn regardless of how much money they have", explanation: "Public libraries provide free access to knowledge for everyone." },
          { question: "What is the author's main purpose in this passage?", options: ["To explain how papyrus plants grow", "To show how public libraries democratized learning over time", "To argue against digital books"], answer: "To show how public libraries democratized learning over time", explanation: "The passage traces how libraries opened knowledge to ordinary citizens." },
        ],
      },
    },
  ],
};

const REPEAT_SPEAK_BY_CLASS: Record<
  number,
  {
    title: string;
    subtitle: string;
    modeLabel: string;
    items: Array<{ kind: "word" | "sentence"; promptText: string; phoneticTip: string; focusTip: string }>;
  }
> = {
  1: {
    title: "Repeat Simple Words & Short Lines",
    subtitle: "Listen to WordZen and repeat easy phonics words & 4-word sentences",
    modeLabel: "Words → Short Sentences",
    items: [
      { kind: "word", promptText: "sunny", phoneticTip: "sun-nee", focusTip: "Say both syllables clearly!" },
      { kind: "word", promptText: "happy", phoneticTip: "hap-pee", focusTip: "Light 'h' breath at the start" },
      { kind: "word", promptText: "friend", phoneticTip: "frend", focusTip: "Blend 'fr' smoothly together" },
      { kind: "sentence", promptText: "I see a red ball.", phoneticTip: "eye see uh red bawl", focusTip: "Speak each word clearly" },
      { kind: "sentence", promptText: "My dog runs fast.", phoneticTip: "my dog runz fast", focusTip: "Sound the 't' at the end of fast" },
    ],
  },
  2: {
    title: "Repeat Daily Words & Polite Sentences",
    subtitle: "Shadow Class 2 words & everyday school/home sentences aloud",
    modeLabel: "Silent-E Words → Daily Sentences",
    items: [
      { kind: "word", promptText: "sparrow", phoneticTip: "spair-oh", focusTip: "Blend 'sp' cleanly" },
      { kind: "word", promptText: "cheerful", phoneticTip: "cheer-ful", focusTip: "Smile on 'cheer'!" },
      { kind: "sentence", promptText: "Please open the window.", phoneticTip: "pleez oh-pun thuh win-doh", focusTip: "Polite tone on 'Please'" },
      { kind: "sentence", promptText: "She rides a green bicycle.", phoneticTip: "shee rydz uh green by-sih-kul", focusTip: "3 syllables in bicycle" },
      { kind: "sentence", promptText: "We eat warm toast together.", phoneticTip: "wee eet worm tohst tuh-geh-ther", focusTip: "Smoothly connect 'together'" },
    ],
  },
  3: {
    title: "Repeat Compound Words & Expressive Sentences",
    subtitle: "Practice tricky blends, polite questions & fluency sentences",
    modeLabel: "Compound Words → Expressive Lines",
    items: [
      { kind: "word", promptText: "adventure", phoneticTip: "ad-ven-chur", focusTip: "Stress the middle 'ven'" },
      { kind: "word", promptText: "sunshine", phoneticTip: "sun-shyn", focusTip: "Clear 'sh' sound in shine" },
      { kind: "sentence", promptText: "Could you show me the puzzle book?", phoneticTip: "kud yoo shoh mee thuh puh-zul buk", focusTip: "Raise your voice slightly at the question mark" },
      { kind: "sentence", promptText: "Two tiny turtles trotted together.", phoneticTip: "too ty-nee tur-tulz trot-id tuh-geh-ther", focusTip: "Fun 't' tongue twister!" },
      { kind: "sentence", promptText: "Yesterday our class visited the science museum.", phoneticTip: "yes-ter-day ow-er klas viz-i-tid...", focusTip: "Pronounce '-ed' clearly in visited" },
    ],
  },
  4: {
    title: "Repeat Multi-Syllable Words & Vivid Sentences",
    subtitle: "Build crisp articulation on Class 4 descriptive vocabulary",
    modeLabel: "Multi-Syllable Words → Descriptive Sentences",
    items: [
      { kind: "word", promptText: "knowledge", phoneticTip: "nol-ij", focusTip: "Silent 'k' at the beginning" },
      { kind: "word", promptText: "curiosity", phoneticTip: "kyoo-ree-os-i-tee", focusTip: "5 smooth syllables" },
      { kind: "word", promptText: "lighthouse", phoneticTip: "lyt-hows", focusTip: "Silent 'gh' in light" },
      { kind: "sentence", promptText: "Although it drizzled, the runners kept sprinting.", phoneticTip: "awl-thoh it driz-uld...", focusTip: "Brief pause at the comma" },
      { kind: "sentence", promptText: "Careful observation leads to wonderful discoveries.", phoneticTip: "kair-ful ob-zer-vay-shun...", focusTip: "Steady, confident pace" },
    ],
  },
  5: {
    title: "Repeat Academic Words & Public-Speaking Lines",
    subtitle: "Master silent letters, rhythm, and confident Class 5 intonation",
    modeLabel: "Academic Words → Fluent Speech Lines",
    items: [
      { kind: "word", promptText: "perseverance", phoneticTip: "pur-suh-veer-uns", focusTip: "Stress on 'veer'" },
      { kind: "word", promptText: "environment", phoneticTip: "en-vy-run-munt", focusTip: "Include the soft 'n' in viron" },
      { kind: "word", promptText: "eloquent", phoneticTip: "el-uh-kwunt", focusTip: "Clear 'kw' sound" },
      { kind: "sentence", promptText: "Through sheer perseverance, she mastered fluent speaking.", phoneticTip: "throo sheer pur-suh-veer-uns...", focusTip: "Pause gently after perseverance" },
      { kind: "sentence", promptText: "Clean energy and community libraries build a brighter future.", phoneticTip: "kleen en-er-jee...", focusTip: "End with strong, clear authority" },
    ],
  },
};

// Add Week 1 Repeat & Speak + Week 3 Flagship Challenges + Weeks 4–52 across all Classes 1–5
for (let classLevel = 1; classLevel <= 5; classLevel++) {
  const existing = [...(LESSONS_BY_CLASS[classLevel] ?? [])];

  const repeatCfg = REPEAT_SPEAK_BY_CLASS[classLevel];
  if (repeatCfg) {
    existing.push({
      weekNumber: 1,
      topicType: "REPEAT_SPEAK",
      title: repeatCfg.title,
      subtitle: repeatCfg.subtitle,
      difficultyTier: classLevel,
      estimatedMinutes: 6 + classLevel,
      xpReward: 30 + classLevel * 5,
      orderIndex: 2,
      content: {
        modeLabel: repeatCfg.modeLabel,
        items: repeatCfg.items,
      },
    });
  }

  if (classLevel >= 2) {
    existing.push({
      weekNumber: 3,
      topicType: "SPELLING",
      title: `Week 3 Class ${classLevel} Spelling Challenge`,
      subtitle: `Progressive Tier-${classLevel} spelling & dictation set`,
      difficultyTier: classLevel,
      estimatedMinutes: 8,
      xpReward: 35 + classLevel * 5,
      orderIndex: 1,
      content: {
        modeLabel: `Week 3 Class ${classLevel} Spellings`,
        allowTileUnscramble: classLevel <= 3,
        requireFullTyping: classLevel >= 3,
        words:
          classLevel === 2
            ? [
                { word: "street", phoneticHint: "s-t-r-ee-t", exampleSentence: "Look both ways before crossing the street.", missingPattern: "s t r _ _ t", difficultyNote: "'str' blend + 'ee'" },
                { word: "market", phoneticHint: "mar-ket", exampleSentence: "We bought fresh mangoes at the market.", missingPattern: "m a r _ _ t", difficultyNote: "Two-syllable word" },
                { word: "garden", phoneticHint: "gar-den", exampleSentence: "Butterflies danced in the sunny garden.", missingPattern: "g a r _ _ n", difficultyNote: "'ar' + 'den'" },
              ]
            : classLevel === 3
            ? [
                { word: "customer", phoneticHint: "cus-tom-er", exampleSentence: "The polite customer thanked the baker.", missingPattern: "c u s t _ _ e r", difficultyNote: "3-syllable noun" },
                { word: "counted", phoneticHint: "count-ed", exampleSentence: "Maya counted her coins carefully.", missingPattern: "c o u n _ _ d", difficultyNote: "'ou' + '-ed' suffix" },
                { word: "receipt", phoneticHint: "re-ceipt", exampleSentence: "Keep the paper receipt inside your bag.", missingPattern: "r e c _ _ p t", difficultyNote: "Silent 'p' + 'ei' after 'c'" },
              ]
            : classLevel === 4
            ? [
                { word: "century", phoneticHint: "cen-tu-ry", exampleSentence: "A century equals one hundred years.", missingPattern: "c e n _ _ r y", difficultyNote: "Soft 'c' before 'e'" },
                { word: "journey", phoneticHint: "jour-ney", exampleSentence: "Their mountain journey lasted three days.", missingPattern: "j o u r _ _ y", difficultyNote: "'our' + '-ney'" },
                { word: "discoveries", phoneticHint: "dis-cov-er-ies", exampleSentence: "Great discoveries often begin with curiosity.", missingPattern: "d i s c o v _ _ i e s", difficultyNote: "Plural of 'discovery' (-y -> -ies)" },
              ]
            : [
                { word: "architecture", phoneticHint: "ar-chi-tec-ture", exampleSentence: "Ancient architecture reveals how cities were planned.", missingPattern: "a r c h i _ _ c t u r e", difficultyNote: "'ch' pronounced /k/" },
                { word: "celebration", phoneticHint: "cel-e-bra-tion", exampleSentence: "The harvest celebration united the whole town.", missingPattern: "c e l e b r _ _ i o n", difficultyNote: "Soft 'c' + '-tion'" },
                { word: "persuasive", phoneticHint: "per-sua-sive", exampleSentence: "She wrote a persuasive speech on clean energy.", missingPattern: "p e r s _ _ s i v e", difficultyNote: "'sua' blend + '-ive'" },
              ],
      },
    });
  }

  existing.push({
    weekNumber: 3,
    topicType: "READING",
    title: `Week 3 Class ${classLevel} Read-Aloud`,
    subtitle: `Level 3 fluency passage tailored for Class ${classLevel}`,
    difficultyTier: classLevel,
    estimatedMinutes: 7,
    xpReward: 30 + classLevel * 5,
    orderIndex: 2,
    content: {
      passageTitle: `Week 3 Story · Class ${classLevel}`,
      passageText:
        classLevel === 1
          ? "My mom and dad bake bread. The warm home smells so sweet. We sit and share a cup of milk."
          : classLevel === 2
          ? "Right down our busy street stands a friendly bakery. Every morning, bakers pull golden loaves from the warm oven while neighbors smile and wave hello."
          : classLevel === 3
          ? "At the corner market, vendors stacked bright baskets of oranges beside jars of wildflower honey. Each customer carried a woven bag to help keep the town clean and green."
          : classLevel === 4
          ? "Centuries ago, travelers crossed vast deserts guided only by gleaming constellations overhead. Their handwritten journals preserved remarkable discoveries about distant valleys, languages, and trade routes."
          : "Exploring ancient architecture teaches us how earlier civilizations solved engineering puzzles without modern machines. Careful arches, cool courtyards, and sun-baked bricks reveal remarkable creativity.",
      targetWpm: 40 + classLevel * 18,
      focusWords: classLevel <= 2 ? ["warm", "share", "street"] : ["travelers", "civilizations", "remarkable"],
      expressionTips: "Read smoothly and pause naturally at every comma and period.",
    },
  });

  existing.push({
    weekNumber: 3,
    topicType: "FILL_BLANKS",
    title: `Week 3 Class ${classLevel} Sentence Builder`,
    subtitle: `Complete Level 3 sentences with Class ${classLevel} grammar`,
    difficultyTier: classLevel,
    estimatedMinutes: 7,
    xpReward: 25 + classLevel * 5,
    orderIndex: 3,
    content: {
      instructions: `Complete each Class ${classLevel} Week 3 sentence!`,
      typedOnly: classLevel >= 4,
      items:
        classLevel === 1
          ? [
              { sentenceBefore: "My family eats warm bread ", sentenceAfter: " home.", answer: "at", options: ["at", "on", "under"], hint: "Use 'at' for home.", grammarTip: "'At home' is a common place phrase." },
              { sentenceBefore: "Two bright lamps ", sentenceAfter: " glowing in our room.", answer: "are", options: ["is", "are", "am"], hint: "Two lamps = plural.", grammarTip: "Use 'are' with plural nouns." },
            ]
          : classLevel === 2
          ? [
              { sentenceBefore: "Friendly neighbors wave hello ", sentenceAfter: " the sunny street.", answer: "along", options: ["along", "under", "inside"], hint: "Moving beside a road.", grammarTip: "Preposition 'along' means following a line." },
              { sentenceBefore: "The baker pulled golden loaves ", sentenceAfter: " the warm oven.", answer: "from", options: ["from", "over", "between"], hint: "Shows where the bread came out.", grammarTip: "'From' shows origin." },
            ]
          : classLevel === 3
          ? [
              { sentenceBefore: "Each polite customer carried ", sentenceAfter: " own woven bag.", answer: "their", options: ["their", "there", "they're"], hint: "Belongs to each customer.", grammarTip: "'Their' shows possession." },
              { sentenceBefore: "Sweet honeybees pollinate flowers ", sentenceAfter: " morning blossoms open.", answer: "whenever", options: ["whenever", "unless", "or"], hint: "Means at any time that...", grammarTip: "'Whenever' introduces a time condition." },
            ]
          : classLevel === 4
          ? [
              { sentenceBefore: "Ancient travelers navigated across vast deserts ", sentenceAfter: " stars guided them.", answer: "because", hint: "Gives a clear cause/reason.", grammarTip: "Use 'because' cleanly in typed cloze clauses." },
              { sentenceBefore: "Their handwritten journals preserved ", sentenceAfter: " discoveries for later centuries.", answer: "remarkable", hint: "Adjective meaning extraordinary.", grammarTip: "Rich adjectives strengthen historical prose." },
            ]
          : [
              { sentenceBefore: "Careful arches and cool courtyards ", sentenceAfter: " sunlit desert architecture.", answer: "define", hint: "Verb meaning characterize or shape.", grammarTip: "Plural subject takes base verb 'define'." },
              { sentenceBefore: "She wrote a ", sentenceAfter: " speech defending public gardens.", answer: "persuasive", hint: "Adjective meaning convincing.", grammarTip: "'-sive' ending marks strong rhetoric adjectives." },
            ],
    },
  });

  const weekTopics = new Map<number, Set<TopicType>>();
  for (const item of existing) {
    if (!weekTopics.has(item.weekNumber)) {
      weekTopics.set(item.weekNumber, new Set<TopicType>());
    }
    weekTopics.get(item.weekNumber)!.add(item.topicType);
  }
  const generated = generateMissingYearlyLessonsForClass(classLevel, weekTopics);
  LESSONS_BY_CLASS[classLevel] = [...existing, ...generated];
}
