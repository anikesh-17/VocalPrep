import type { SentenceBuildingQuestion } from '../types/sentenceBuilding';

/**
 * Creates a word token with a unique ID.
 * Uses a simple ID format: word text + index to ensure uniqueness.
 */
function word(text: string, index: number): SentenceBuildingQuestion['scrambledWords'][0] {
  return { id: `${text}-${index}`, text };
}

/**
 * 10 Sentence Building Practice Questions.
 *
 * Each question presents a set of scrambled words that the user must
 * arrange into a grammatically correct sentence. The questions cover
 * various grammar structures: simple present, past tense, questions,
 * compound sentences, passive voice, etc.
 */
export const SENTENCE_BUILDING_QUESTIONS: SentenceBuildingQuestion[] = [
  // Q1: Simple present - subject + verb + object
  {
    id: 'sb1',
    scrambledWords: [
      word('student', 0),
      word('the', 1),
      word('reads', 2),
      word('book', 3),
      word('the', 4),
    ],
    correctSentence: 'The student reads the book.',
    explanation:
      'Standard SVO (Subject-Verb-Object) word order in English. The definite article "the" appears before both the subject and object nouns.',
  },
  // Q2: Future tense with "going to"
  {
    id: 'sb2',
    scrambledWords: [
      word('tomorrow', 0),
      word('meeting', 1),
      word('the', 2),
      word('is', 3),
      word('morning', 4),
    ],
    correctSentence: 'The meeting is tomorrow morning.',
    explanation:
      'Subject + verb (is) + time expression. "Tomorrow morning" functions as an adverbial phrase indicating when the meeting takes place.',
  },
  // Q3: Past tense with time marker
  {
    id: 'sb3',
    scrambledWords: [
      word('yesterday', 0),
      word('finished', 1),
      word('the', 2),
      word('project', 3),
      word('team', 4),
      word('the', 5),
    ],
    correctSentence: 'The team finished the project yesterday.',
    explanation:
      'Subject (The team) + past tense verb (finished) + object (the project) + time adverb (yesterday). Time adverbs typically go at the end of the sentence.',
  },
  // Q4: Question formation - present continuous
  {
    id: 'sb4',
    scrambledWords: [
      word('you', 0),
      word('are', 1),
      word('what', 2),
      word('doing', 3),
      word('now', 4),
    ],
    correctSentence: 'What are you doing now?',
    explanation:
      'Wh-question structure: Question word (What) + auxiliary (are) + subject (you) + main verb -ing (doing) + time adverb (now).',
  },
  // Q5: Compound sentence with coordinating conjunction
  {
    id: 'sb5',
    scrambledWords: [
      word('and', 0),
      word('studied', 1),
      word('hard', 2),
      word('she', 3),
      word('passed', 4),
      word('the', 5),
      word('exam', 6),
      word('so', 7),
    ],
    correctSentence: 'She studied hard so she passed the exam.',
    explanation:
      'Two independent clauses joined by the coordinating conjunction "so" (indicating result). First clause: Subject + verb + adverb. Second clause: Subject + verb + object.',
  },
  // Q6: Passive voice
  {
    id: 'sb6',
    scrambledWords: [
      word('was', 0),
      word('the', 1),
      word('written', 2),
      word('by', 3),
      word('report', 4),
      word('manager', 5),
      word('the', 6),
    ],
    correctSentence: 'The report was written by the manager.',
    explanation:
      'Passive voice structure: Subject (The report) + be verb (was) + past participle (written) + by + agent (the manager). The object of the active sentence becomes the subject.',
  },
  // Q7: Conditional (first conditional)
  {
    id: 'sb7',
    scrambledWords: [
      word('will', 0),
      word('rain', 1),
      word('tomorrow', 2),
      word('if', 3),
      word('it', 4),
      word('rains', 5),
    ],
    correctSentence: 'It will rain tomorrow if it rains.',
    explanation:
      'First conditional structure: Main clause (will + base verb) + if clause (present simple). The sentence shows a real possibility in the future.',
  },
  // Q8: Present perfect with "already"
  {
    id: 'sb8',
    scrambledWords: [
      word('already', 0),
      word('has', 1),
      word('finished', 2),
      word('the', 3),
      word('work', 4),
      word('he', 5),
    ],
    correctSentence: 'He has already finished the work.',
    explanation:
      'Present perfect structure: Subject + has/have + adverb (already) + past participle + object. "Already" typically goes between the auxiliary and the past participle.',
  },
  // Q9: Question with modal verb
  {
    id: 'sb9',
    scrambledWords: [
      word('can', 0),
      word('you', 1),
      word('help', 2),
      word('me', 3),
      word('please', 4),
    ],
    correctSentence: 'Can you help me please?',
    explanation:
      'Yes/no question with modal verb: Modal (can) + subject (you) + base verb (help) + object (me) + polite marker (please).',
  },
  // Q10: Complex sentence with relative clause
  {
    id: 'sb10',
    scrambledWords: [
      word('who', 0),
      word('won', 1),
      word('the', 2),
      word('prize', 3),
      word('is', 4),
      word('student', 5),
      word('the', 6),
    ],
    correctSentence: 'The student who won the prize is the winner.',
    explanation:
      'Complex sentence with a relative clause. Main clause: "The student is the winner." Relative clause: "who won the prize" modifies "the student".',
  },
];

/** Total question count (typed number for safety). */
export const SENTENCE_BUILDING_TOTAL_QUESTIONS = SENTENCE_BUILDING_QUESTIONS.length;

/** Estimated duration in minutes. */
export const SENTENCE_BUILDING_ESTIMATED_MINUTES = 10;