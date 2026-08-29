import type { SpeakingPrompt } from '../types/speaking';

/**
 * 8 Speaking Practice prompts.
 *
 * Each prompt represents a different speaking task type commonly found
 * in spoken English assessments. Responses are evaluated locally
 * using deterministic heuristics (no paid AI API).
 */
export const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  // Q1: Personal experience
  {
    id: 'sp1',
    prompt:
      'Tell us about a memorable trip you have taken. Describe where you went, what you did, and why it was memorable.',
    category: 'Personal Experience',
    estimatedTimeSeconds: 60,
    explanation:
      'Give a clear beginning, middle, and end. Mention specific details like the location, people you were with, and what made it special.',
  },
  // Q2: Opinion
  {
    id: 'sp2',
    prompt:
      'Do you think it is better to study alone or in a group? Explain your opinion with reasons.',
    category: 'Opinion',
    estimatedTimeSeconds: 60,
    explanation:
      'State your preference clearly, then give at least two reasons or examples to support it. Acknowledge the other side briefly.',
  },
  // Q3: Situation-based response
  {
    id: 'sp3',
    prompt:
      'You have just moved to a new city and do not know anyone. How would you go about meeting new people and building a social life?',
    category: 'Situation-Based Response',
    estimatedTimeSeconds: 60,
    explanation:
      'Talk about practical steps you could take, such as joining clubs, attending events, or using social platforms. Be specific about actions.',
  },
  // Q4: Description
  {
    id: 'sp4',
    prompt:
      'Describe your favorite place in your city. Explain what makes it special and why you enjoy going there.',
    category: 'Description',
    estimatedTimeSeconds: 60,
    explanation:
      'Use sensory details and vivid language. Talk about the appearance, atmosphere, and what activities you enjoy doing there.',
  },
  // Q5: Workplace communication
  {
    id: 'sp5',
    prompt:
      'You disagree with an important decision made by your team leader at work. How would you handle the situation?',
    category: 'Workplace Communication',
    estimatedTimeSeconds: 60,
    explanation:
      'Explain how you would respectfully express your concerns, suggest alternatives, and seek a constructive resolution.',
  },
  // Q6: Problem solving
  {
    id: 'sp6',
    prompt:
      'A close friend is struggling with their mental health but refuses to seek professional help. What would you do and say to them?',
    category: 'Problem Solving',
    estimatedTimeSeconds: 60,
    explanation:
      'Describe how you would show empathy, encourage them gently, and help them find appropriate resources without being pushy.',
  },
  // Q7: Short presentation
  {
    id: 'sp7',
    prompt:
      'You are giving a short presentation about the benefits of learning a second language. What points would you cover?',
    category: 'Short Presentation',
    estimatedTimeSeconds: 90,
    explanation:
      'Organize your points logically with a clear introduction, two to three main ideas, and a brief conclusion. Use signposting language.',
  },
  // Q8: Interview-style question
  {
    id: 'sp8',
    prompt:
      'Tell me about yourself. Walk me through your background, your current goals, and where you see yourself in the next five years.',
    category: 'Interview-Style',
    estimatedTimeSeconds: 90,
    explanation:
      'Structure your answer as a mini-biography: past experiences, present situation and goals, and future aspirations. Be concise but informative.',
  },
];

/** Total question count. */
export const SPEAKING_TOTAL_PROMPTS = SPEAKING_PROMPTS.length;

/** Estimated duration in minutes. */
export const SPEAKING_ESTIMATED_MINUTES = 10;