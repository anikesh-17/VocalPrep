import type { ReadingQuestion } from '../types/reading';

/**
 * Locally-stored reading practice questions.
 * 10 questions across 4 short passages, mixing question types:
 *   - Main idea
 *   - Specific information
 *   - Vocabulary in context
 *   - Inference
 *   - True/False style comprehension (rephrased as MCQ)
 */
export const READING_QUESTIONS: ReadingQuestion[] = [
  // ── Passage 1: Remote work ────────────────────────────────────────────────
  {
    id: 'r1',
    passage:
      'When the global pandemic forced millions of office workers to stay home in 2020, many predicted that remote work would soon disappear once offices reopened. That prediction proved wrong. Five years later, a significant share of knowledge workers continue to split their time between home and the office, and a smaller but growing group work fully remotely. Companies have discovered that distributed teams can be just as productive as in-office teams, and many employees now consider flexibility a basic expectation rather than a perk.',
    question: 'What is the main idea of the passage?',
    options: [
      'Remote work was a temporary response to a global crisis.',
      'Remote work has become a lasting part of how many companies operate.',
      'Office workers prefer in-office work to remote work.',
      'Productivity drops sharply when employees work from home.',
    ],
    correctAnswer: 1,
    explanation:
      'The passage describes how remote work, initially thought temporary, has continued and even expanded, making it a lasting feature of modern work.',
    type: 'Main idea',
  },
  {
    id: 'r2',
    passage:
      'When the global pandemic forced millions of office workers to stay home in 2020, many predicted that remote work would soon disappear once offices reopened. That prediction proved wrong. Five years later, a significant share of knowledge workers continue to split their time between home and the office, and a smaller but growing group work fully remotely. Companies have discovered that distributed teams can be just as productive as in-office teams, and many employees now consider flexibility a basic expectation rather than a perk.',
    question:
      'According to the passage, how do many employees now view workplace flexibility?',
    options: [
      'As a rare privilege granted only to senior staff.',
      'As a temporary benefit tied to emergency conditions.',
      'As a basic expectation rather than a special perk.',
      'As something companies are trying to remove.',
    ],
    correctAnswer: 2,
    explanation:
      'The final sentence states that flexibility is now considered "a basic expectation rather than a perk."',
    type: 'Specific information',
  },

  // ── Passage 2: Coffee ────────────────────────────────────────────────────
  {
    id: 'r3',
    passage:
      'Coffee is one of the most widely consumed beverages in the world, and yet its history is full of unexpected twists. Although the plant is native to Ethiopia, large-scale coffee cultivation began in Yemen in the 15th century. From there, it spread through the Ottoman Empire and, by the 17th century, had reached Europe. Coffeehouses quickly became centers of social life, and in some cities they were even accused of encouraging political unrest. Today, coffee is grown in over 70 countries, and the industry supports the livelihoods of an estimated 125 million people worldwide.',
    question: 'Where did large-scale coffee cultivation first begin?',
    options: ['Ethiopia', 'Turkey', 'Yemen', 'Italy'],
    correctAnswer: 2,
    explanation:
      'The passage states that "large-scale coffee cultivation began in Yemen in the 15th century."',
    type: 'Specific information',
  },
  {
    id: 'r4',
    passage:
      'Coffee is one of the most widely consumed beverages in the world, and yet its history is full of unexpected twists. Although the plant is native to Ethiopia, large-scale coffee cultivation began in Yemen in the 15th century. From there, it spread through the Ottoman Empire and, by the 17th century, had reached Europe. Coffeehouses quickly became centers of social life, and in some cities they were even accused of encouraging political unrest. Today, coffee is grown in over 70 countries, and the industry supports the livelihoods of an estimated 125 million people worldwide.',
    question:
      'In this passage, the word "unexpected" most nearly means:',
    options: [
      'Boring and predictable.',
      'Surprising or not anticipated.',
      'Carefully planned in advance.',
      'Common and well-known.',
    ],
    correctAnswer: 1,
    explanation:
      'In context, "unexpected twists" refers to surprising turns of events in coffee\'s history.',
    type: 'Vocabulary in context',
  },

  // ── Passage 3: Sleep ─────────────────────────────────────────────────────
  {
    id: 'r5',
    passage:
      'For decades, scientists believed that the primary purpose of sleep was simply to give the body time to rest. Modern research, however, paints a far more complex picture. While we sleep, the brain is actively consolidating memories, clearing out waste products, and regulating emotions. Studies have shown that people who are sleep-deprived perform noticeably worse on tasks that require focus, and they are also more likely to interpret neutral events in a negative light. In other words, sleep is not a luxury — it is one of the most important factors influencing how we think, feel, and perform each day.',
    question: 'What can be inferred about the author\'s view of sleep?',
    options: [
      'Sleep is a wasteful use of time that should be minimized.',
      'Sleep is essential for both mental and emotional functioning.',
      'Most people already get more sleep than they need.',
      'Scientists still understand very little about why we sleep.',
    ],
    correctAnswer: 1,
    explanation:
      'The author emphasizes sleep\'s importance for memory, focus, and emotional regulation, calling it "one of the most important factors."',
    type: 'Inference',
  },
  {
    id: 'r6',
    passage:
      'For decades, scientists believed that the primary purpose of sleep was simply to give the body time to rest. Modern research, however, paints a far more complex picture. While we sleep, the brain is actively consolidating memories, clearing out waste products, and regulating emotions. Studies have shown that people who are sleep-deprived perform noticeably worse on tasks that require focus, and they are also more likely to interpret neutral events in a negative light. In other words, sleep is not a luxury — it is one of the most important factors influencing how we think, feel, and perform each day.',
    question: 'Which statement is TRUE according to the passage?',
    options: [
      'Sleep-deprived people tend to be more optimistic than average.',
      'Older research correctly described sleep as essential for the brain.',
      'Sleep helps the brain clear out waste products.',
      'Most people underestimate the importance of feeling rested.',
    ],
    correctAnswer: 2,
    explanation:
      'The passage directly states that during sleep, the brain is "clearing out waste products."',
    type: 'True/False',
  },

  // ── Passage 4: Urban gardens ─────────────────────────────────────────────
  {
    id: 'r7',
    passage:
      'In cities around the world, a quiet transformation is taking place on rooftops, balconies, and abandoned lots. Community gardens — small plots of land shared by neighbors — are springing up in places that were once considered unusable. Beyond producing fresh vegetables, these spaces have become gathering points where residents exchange recipes, teach children about food, and build friendships that cross cultural lines. Urban planners have taken notice: studies suggest that neighborhoods with active community gardens report lower crime rates and stronger social ties than comparable areas without them.',
    question: 'What is the main idea of the passage?',
    options: [
      'Community gardens are a wasteful use of urban land.',
      'Community gardens provide both food and social benefits to neighborhoods.',
      'Urban planners prefer parks to community gardens.',
      'Crime rates are the only meaningful measure of neighborhood health.',
    ],
    correctAnswer: 1,
    explanation:
      'The passage emphasizes both the food-producing and the social/communal benefits of community gardens.',
    type: 'Main idea',
  },
  {
    id: 'r8',
    passage:
      'In cities around the world, a quiet transformation is taking place on rooftops, balconies, and abandoned lots. Community gardens — small plots of land shared by neighbors — are springing up in places that were once considered unusable. Beyond producing fresh vegetables, these spaces have become gathering points where residents exchange recipes, teach children about food, and build friendships that cross cultural lines. Urban planners have taken notice: studies suggest that neighborhoods with active community gardens report lower crime rates and stronger social ties than comparable areas without them.',
    question:
      'According to the passage, what do urban planners notice about community gardens?',
    options: [
      'They reduce the supply of fresh vegetables.',
      'They are linked to lower crime and stronger social ties.',
      'They take up land that should be used for housing.',
      'They are more popular in rural areas than in cities.',
    ],
    correctAnswer: 1,
    explanation:
      'The passage says studies "suggest that neighborhoods with active community gardens report lower crime rates and stronger social ties."',
    type: 'Specific information',
  },

  // ── Passage 5: Ocean microbes ────────────────────────────────────────────
  {
    id: 'r9',
    passage:
      'The ocean covers more than 70 percent of Earth\'s surface, yet much of its life remains invisible. Tiny organisms called phytoplankton drift through the upper layers of seawater, capturing sunlight and carbon dioxide to produce energy. Despite their microscopic size, phytoplankton are responsible for roughly half of all oxygen produced on Earth each year. Scientists have recently begun to study how rising ocean temperatures affect these organisms, and early findings suggest that even small changes in temperature can disrupt the delicate balance of marine ecosystems. Protecting phytoplankton, the researchers argue, may be one of the most effective ways to address climate change.',
    question: 'What is the author\'s primary purpose in this passage?',
    options: [
      'To argue that phytoplankton deserve greater protection.',
      'To describe the physical appearance of phytoplankton.',
      'To compare ocean life with life on land.',
      'To explain why most ocean species are now extinct.',
    ],
    correctAnswer: 0,
    explanation:
      'The final sentence makes the author\'s purpose clear: arguing for greater protection of phytoplankton as a climate-change strategy.',
    type: 'Inference',
  },
  {
    id: 'r10',
    passage:
      'The ocean covers more than 70 percent of Earth\'s surface, yet much of its life remains invisible. Tiny organisms called phytoplankton drift through the upper layers of seawater, capturing sunlight and carbon dioxide to produce energy. Despite their microscopic size, phytoplankton are responsible for roughly half of all oxygen produced on Earth each year. Scientists have recently begun to study how rising ocean temperatures affect these organisms, and early findings suggest that even small changes in temperature can disrupt the delicate balance of marine ecosystems. Protecting phytoplankton, the researchers argue, may be one of the most effective ways to address climate change.',
    question:
      'In this passage, the word "delicate" most nearly means:',
    options: [
      'Strong and resilient.',
      'Easily upset or damaged.',
      'Loud and obvious.',
      'Beautiful and decorative.',
    ],
    correctAnswer: 1,
    explanation:
      'In context, "delicate balance" refers to an ecosystem that can be easily disturbed by small changes in temperature.',
    type: 'Vocabulary in context',
  },
];

/** Total question count (typed number for safety). */
export const READING_TOTAL_QUESTIONS = READING_QUESTIONS.length;

/** Estimated duration in minutes. */
export const READING_ESTIMATED_MINUTES = 10;
