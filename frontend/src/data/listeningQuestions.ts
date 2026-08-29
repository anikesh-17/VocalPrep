import type { ListeningQuestion } from '../types/listening';

/**
 * 10 listening practice questions.
 *
 * Audio files are expected in `frontend/public/audio/listening/`.
 * During development, if the file is missing, the player renders a synthesized
 * Web Audio fallback so the module is still fully testable.
 *
 * File naming convention: `l1.mp3`, `l2.mp3`, … `l10.mp3`
 */

export const LISTENING_QUESTIONS: ListeningQuestion[] = [
  // ── Q1: Phone conversation — restaurant reservation ────────────────────────
  {
    id: 'l1',
    audioSrc: '/audio/listening/l1.mp3',
    durationHintSeconds: 60,
    scene: 'Phone conversation at a restaurant',
    transcript: `Receptionist: "Good evening, The Maple Leaf Restaurant. How can I help you?"

Caller: "Hello, I'd like to make a reservation for Saturday evening."

Receptionist: "Of course. For how many people?"

Caller: "Four people. Could we have a table for 7:30 PM?"

Receptionist: "Let me check... Yes, we have a table available. May I have a name for the reservation?"

Caller: "It's under Patel."

Receptionist: "Wonderful. We'll see you at 7:30 on Saturday. Is there anything else?"

Caller: "No, that's all. Thank you so much."`,
    question: 'What time is the reservation for?',
    options: [
      'Saturday at 7:00 PM',
      'Saturday at 7:30 PM',
      'Sunday at 7:30 PM',
      'Friday at 7:30 PM',
    ],
    correctAnswer: 1,
    explanation:
      'The caller asks for "a table for 7:30 PM" and the receptionist confirms "7:30 on Saturday."',
    type: 'Specific information',
  },
  // ── Q2: University announcement ──────────────────────────────────────────
  {
    id: 'l2',
    audioSrc: '/audio/listening/l2.mp3',
    durationHintSeconds: 75,
    scene: 'University campus announcement',
    transcript: `Good morning, students. This is a reminder that midterm examination schedules have been posted on the student portal. Please log in to check your assigned room and time slot. Exams begin next Monday, the 14th, and will run through Friday the 18th. Students who need special accommodations must submit their requests by the end of this week. Calculators are permitted in mathematics and science exams only. All other exams are closed-book. Please direct any questions to your course instructor or the examination office on the second floor of Whitmore Hall. Good luck with your studies.`,
    question: 'What must students do if they need special exam accommodations?',
    options: [
      'Email the examination office directly on the day of the exam.',
      'Log in to the student portal to reserve a calculator.',
      'Submit accommodation requests by the end of the current week.',
      'Visit Whitmore Hall to pick up their exam schedule.',
    ],
    correctAnswer: 2,
    explanation:
      'The announcement clearly states that students needing special accommodations "must submit their requests by the end of this week."',
    type: 'Specific information',
  },
  // ── Q3: Weather forecast ──────────────────────────────────────────────────
  {
    id: 'l3',
    audioSrc: '/audio/listening/l3.mp3',
    durationHintSeconds: 50,
    scene: 'Weather forecast on the radio',
    transcript: `Here is your weather update for today and tomorrow. Today will be mostly sunny with a high of 24 degrees Celsius and a light breeze from the northwest. This evening, temperatures will drop to around 16 degrees, so you may want a light jacket if you are heading out. Tomorrow, conditions will change significantly — expect cloudy skies with a 70 percent chance of rain, especially in the afternoon. The high will be 20 degrees. If you are planning outdoor activities, today is definitely the better choice.`,
    question: 'Which day is better for outdoor activities?',
    options: [
      'Today, because it will be sunny.',
      'Tomorrow, because it will be warmer.',
      'Today, because it will be cloudy.',
      'Tomorrow, because it will be sunny.',
    ],
    correctAnswer: 0,
    explanation:
      'The forecast explicitly states "today is definitely the better choice" for outdoor plans, and describes today as "mostly sunny" while tomorrow has a "70 percent chance of rain."',
    type: 'Inference',
  },
  // ── Q4: Job interview ─────────────────────────────────────────────────────
  {
    id: 'l4',
    audioSrc: '/audio/listening/l4.mp3',
    durationHintSeconds: 90,
    scene: 'Job interview at a marketing firm',
    transcript: `Interviewer: "Thank you for coming in today. I have read your resume, and I am impressed with your background. Could you tell me why you are interested in this position?"

Candidate: "I have followed your company's work for several years, and I am particularly drawn to your approach to digital storytelling. I believe my skills in content strategy would fit well with your team."

Interviewer: "That is great to hear. And how do you handle tight deadlines?"

Candidate: "I usually break a large project into smaller tasks and set mini-deadlines for myself. I also communicate proactively with my team so that unexpected issues are addressed quickly."

Interviewer: "Excellent. One more question — where do you see yourself professionally in five years?"

Candidate: "I hope to grow into a leadership role within a creative team, contribute to strategic decisions, and continue developing my skills in this field."`,
    question: 'According to the candidate, how do they handle tight deadlines?',
    options: [
      'They ask their team to extend the deadline whenever possible.',
      'They prioritize speed over quality to finish quickly.',
      'They break projects into smaller tasks and communicate with the team.',
      'They delegate most of the work to junior team members.',
    ],
    correctAnswer: 2,
    explanation:
      'The candidate states they "break a large project into smaller tasks and set mini-deadlines" and "communicate proactively with the team."',
    type: 'Specific information',
  },
  // ── Q5: News report ────────────────────────────────────────────────────────
  {
    id: 'l5',
    audioSrc: '/audio/listening/l5.mp3',
    durationHintSeconds: 70,
    scene: 'News report about a city initiative',
    transcript: `The mayor of Greenville announced yesterday a new citywide recycling program that will launch on the first of next month. Under the new system, households will receive color-coded bins for paper, plastics, and glass. Collection schedules will remain unchanged, but residents are asked to separate their waste before the pickup day. The city estimates that the program could reduce landfill waste by up to 40 percent over the next two years. Residents who need replacement bins can contact the Department of Public Works. The mayor emphasized that the program is voluntary but encouraged everyone to participate.`,
    question: 'What is the main goal of the new recycling program?',
    options: [
      'To increase household waste collection fees.',
      'To generate revenue from selling recycled materials.',
      'To reduce the amount of waste sent to landfills.',
      'To replace the existing city waste collection service.',
    ],
    correctAnswer: 2,
    explanation:
      'The report states the program "could reduce landfill waste by up to 40 percent over the next two years," which directly answers what the goal is.',
    type: 'Main idea',
  },
  // ── Q6: Customer service call ─────────────────────────────────────────────
  {
    id: 'l6',
    audioSrc: '/audio/listening/l6.mp3',
    durationHintSeconds: 80,
    scene: 'Customer service call about a bank account',
    transcript: `Agent: "Good afternoon, thank you for calling National Bank. My name is Diana. How can I assist you today?"

Customer: "Hi Diana, I am calling because I noticed a charge on my account that I do not recognize."

Agent: "I am sorry to hear that. Could you please confirm your account number and the date of the transaction?"

Customer: "Yes, my account number ends in 7482, and the charge was on the 22nd of September."

Agent: "Thank you. I can see a charge of 89 dollars from an online store on that date. Is that the transaction you are referring to?"

Customer: "No, I have never shopped at that store."

Agent: "Understood. I will flag this transaction for investigation and send you a confirmation email within 24 hours. We will also issue a temporary hold on that charge while we look into it."`,
    question: 'What will the bank agent do about the unrecognized charge?',
    options: [
      "Refund the 89 dollars immediately to the customer's account.",
      'Send the customer a new debit card in the mail.',
      'Flag the transaction for investigation and place a temporary hold on it.',
      'Ask the customer to visit a local bank branch in person.',
    ],
    correctAnswer: 2,
    explanation:
      'The agent explicitly says she will "flag this transaction for investigation," "send a confirmation email within 24 hours," and "issue a temporary hold on that charge."',
    type: 'Specific information',
  },
  // ── Q7: Directions ────────────────────────────────────────────────────────
  {
    id: 'l7',
    audioSrc: '/audio/listening/l7.mp3',
    durationHintSeconds: 55,
    scene: 'Asking for directions on the street',
    transcript: `Stranger: "Excuse me, could you tell me how to get to the Central Library?"

Local: "Of course! Walk straight down this street for two blocks until you reach the traffic lights. Turn left at the lights, and the library is the first building on your right — you cannot miss it. It has a large blue dome."

Stranger: "Thank you! Is it open on Sundays?"

Local: "Yes, it opens at 9 in the morning and closes at 6 in the evening on Sundays. The main entrance is on Oak Street, which is the road running along the right side of the building."

Stranger: "That is very helpful, thank you so much."

Local: "You are welcome. Enjoy your visit!"`,
    question: "How does the local describe the library's appearance?",
    options: [
      'It has a tall clock tower.',
      'It has a large blue dome.',
      'It is the tallest building on the street.',
      'It has a red brick exterior.',
    ],
    correctAnswer: 1,
    explanation:
      'The local says "the library is the first building on your right — you cannot miss it. It has a large blue dome."',
    type: 'Specific information',
  },
  // ── Q8: Academic lecture ──────────────────────────────────────────────────
  {
    id: 'l8',
    audioSrc: '/audio/listening/l8.mp3',
    durationHintSeconds: 95,
    scene: 'Short university lecture on the water cycle',
    transcript: `Professor: "Today we are going to discuss the water cycle, one of the most fundamental processes on Earth. Water on the surface is heated by the sun and evaporates, turning from liquid into vapor and rising into the atmosphere. As it rises, it cools and condenses to form clouds. Eventually, the water falls back to the surface as precipitation — rain, snow, sleet, or hail. Some of this water collects in rivers and lakes, some soaks into the ground to become groundwater, and some returns to the oceans. From there, the cycle begins again. This process is also called the hydrologic cycle. Human activities, such as deforestation and the burning of fossil fuels, can disrupt this cycle and lead to changes in local and global climate patterns."`,
    question: 'According to the lecture, what happens to water after it precipitates?',
    options: [
      'It immediately evaporates back into the atmosphere.',
      'It collects only in underground aquifers.',
      'It flows into rivers, lakes, and groundwater, eventually returning to oceans.',
      'It is stored permanently in clouds until the next cycle.',
    ],
    correctAnswer: 2,
    explanation:
      'The professor states that after precipitation, "some of this water collects in rivers and lakes, some soaks into the ground to become groundwater, and some returns to the oceans."',
    type: 'Specific information',
  },
  // ── Q9: Voicemail ─────────────────────────────────────────────────────────
  {
    id: 'l9',
    audioSrc: '/audio/listening/l9.mp3',
    durationHintSeconds: 45,
    scene: 'Voicemail from a colleague',
    transcript: `Hey Jamie, it is Sam. I am just calling to confirm our meeting for tomorrow. We are still on for 10 o'clock in the morning in Conference Room B on the third floor, right? I wanted to make sure you had the updated presentation deck I sent over this afternoon. Please let me know if you have any trouble opening the file. If I do not hear back, I will assume everything is fine. Talk soon. Bye!`,
    question: 'Where is the meeting scheduled to take place?',
    options: [
      'In Conference Room A on the second floor.',
      'In Conference Room B on the third floor.',
      'In the main lobby at 10 AM.',
      'Via video call at 10 o\'clock.',
    ],
    correctAnswer: 1,
    explanation:
      'Sam clearly states the meeting is "for 10 o\'clock in the morning in Conference Room B on the third floor."',
    type: 'Specific information',
  },
  // ── Q10: Documentary excerpt ───────────────────────────────────────────────
  {
    id: 'l10',
    audioSrc: '/audio/listening/l10.mp3',
    durationHintSeconds: 100,
    scene: 'Documentary excerpt about a famous city',
    transcript: `Narrator: "Tokyo, the capital city of Japan, is one of the most populous metropolitan areas in the world. With more than 13 million residents within the city limits and nearly 38 million in the greater metropolitan region, it is a city that never truly sleeps. Tokyo blends the ancient and the modern in a way that few other cities can match. Within a short walk of the gleaming skyscrapers of Shinjuku, you will find centuries-old temples surrounded by tranquil gardens. The city's food scene is legendary — from street vendors selling traditional snacks to world-renowned fine-dining restaurants. Every neighborhood has its own distinct character, and visitors often say that exploring Tokyo feels like discovering a dozen different cities at once."`,
    question: "What does the narrator say about Tokyo's food scene?",
    options: [
      'It is limited mainly to traditional temple food.',
      'It is famous only for its fine-dining restaurants.',
      'It ranges from street vendors to world-renowned restaurants.',
      'It is primarily located in the Shinjuku business district.',
    ],
    correctAnswer: 2,
    explanation:
      'The narrator describes Tokyo\'s food scene as ranging "from street vendors selling traditional snacks to world-renowned fine-dining restaurants."',
    type: 'Specific information',
  },
];

/** Total question count. */
export const LISTENING_TOTAL_QUESTIONS = LISTENING_QUESTIONS.length;

/** Estimated duration in minutes. */
export const LISTENING_ESTIMATED_MINUTES = 10;
