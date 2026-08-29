import {
  BookOpen,
  Headphones,
  Mic,
  Puzzle,
  type LucideIcon,
} from 'lucide-react';

export type SkillSlug = 'reading' | 'listening' | 'speaking' | 'sentence-building';

export interface SkillMeta {
  slug: SkillSlug;
  title: string;
  shortTitle: string;
  description: string;
  icon: LucideIcon;
  /** Tailwind color family key (sky, violet, rose, amber) */
  color: 'sky' | 'violet' | 'rose' | 'amber';
  difficulty: 'Beginner → Advanced';
  duration: string;
  questions: number;
  cta: string;
  path: string;
  /** Display label for "questions" metric (e.g. "Prompts" for speaking) */
  questionsLabel: string;
}

export const SKILLS: SkillMeta[] = [
  {
    slug: 'reading',
    title: 'Reading',
    shortTitle: 'Reading',
    description:
      'Read passages and answer questions to improve comprehension, speed, and accuracy.',
    icon: BookOpen,
    color: 'sky',
    difficulty: 'Beginner → Advanced',
    duration: '5–10 min',
    questions: 10,
    questionsLabel: 'Questions',
    cta: 'Start Reading',
    path: '/practice/reading',
  },
  {
    slug: 'listening',
    title: 'Listening',
    shortTitle: 'Listening',
    description:
      'Listen to spoken English and test your ability to understand conversations and information.',
    icon: Headphones,
    color: 'violet',
    difficulty: 'Beginner → Advanced',
    duration: '5–10 min',
    questions: 10,
    questionsLabel: 'Questions',
    cta: 'Start Listening',
    path: '/practice/listening',
  },
  {
    slug: 'speaking',
    title: 'Speaking',
    shortTitle: 'Speaking',
    description:
      'Speak naturally and practice pronunciation, fluency, and spoken communication.',
    icon: Mic,
    color: 'rose',
    difficulty: 'Beginner → Advanced',
    duration: '5–10 min',
    questions: 8,
    questionsLabel: 'Prompts',
    cta: 'Start Speaking',
    path: '/practice/speaking',
  },
  {
    slug: 'sentence-building',
    title: 'Sentence Building',
    shortTitle: 'Sentence Building',
    description:
      'Arrange words and complete sentences to improve grammar and sentence formation.',
    icon: Puzzle,
    color: 'amber',
    difficulty: 'Beginner → Advanced',
    duration: '5–10 min',
    questions: 10,
    questionsLabel: 'Questions',
    cta: 'Start Sentence Practice',
    path: '/practice/sentence-building',
  },
];

export const SKILL_BY_SLUG: Record<SkillSlug, SkillMeta> = SKILLS.reduce(
  (acc, skill) => {
    acc[skill.slug] = skill;
    return acc;
  },
  {} as Record<SkillSlug, SkillMeta>
);
