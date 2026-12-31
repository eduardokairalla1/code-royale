/**
 * Questions people ask about the game, answered under the home's card.
 *
 * Plain answers with concrete facts are what search engines and AI
 * assistants quote, so they live in the page and in its structured data.
 */

// --- IMPORTS ---
import { Paper } from '../../components/paper/paper.tsx';
import styles from './faq.module.css';
import { motion } from 'motion/react';
import { Link } from 'react-router';

// --- GLOBALS ---
// NOTE: keep the facts true: the languages and the room size (the
//       backend's MAX_PLAYERS_PER_ROOM) change over time; the challenge
//       count is left out, as challenges come and go
const QUESTIONS: Question[] = [
  {
    question: 'What is Code Royale?',
    answer: 'A free multiplayer coding game. Create a room and share its '
      + 'code: everyone gets the same challenge and the same clock, writes '
      + 'a solution, and submits it against hidden tests. The most tests '
      + 'passed wins the round.',
  },
  {
    question: 'Do I need an account?',
    answer: 'No. Pick a name and play, in the browser. There is nothing to '
      + 'install and nothing to sign up for.',
  },
  {
    question: 'Which languages can I use?',
    answer: 'Python, JavaScript, Go, Java, C, C++ and Rust, each with '
      + 'autocomplete in the editor. Everyone in a room picks their own.',
  },
  {
    question: 'How many people can play?',
    answer: 'Up to 20 players per room. Play alone to practice, with a few '
      + 'friends, or with a whole class.',
  },
  {
    question: 'What are the challenges like?',
    answer: 'Challenges from easy to hard: strings, math, arrays, '
      + 'parsing, graphs and dynamic programming. The host picks the '
      + 'difficulties, and anyone can write a new challenge for the game.',
    link: { to: '/challenges', label: 'See every challenge →' },
  },
  {
    question: 'Is it good for practicing algorithms?',
    answer: 'Yes. Many players use it to practice data structures and '
      + 'algorithms, or to get ready for coding interviews: a clock and a '
      + 'friend to beat make practice stick.',
  },
  {
    question: 'Is it really free?',
    answer: 'Yes: no ads, no paid plan, and open source under the MIT '
      + 'license, on GitHub.',
  },
];

// plays once, when the section scrolls into view
const VIEWPORT = { once: true, amount: 0.2 } as const;

// the sheet comes in, then its answers, one after the other
const SHEET = {
  hidden: { opacity: 0, y: 40, rotate: 1.5 },
  shown: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 20,
      delay: 0.1,
      delayChildren: 0.25,
      staggerChildren: 0.06,
    },
  },
} as const;

const ANSWER = {
  hidden: { opacity: 0, y: 14 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 260, damping: 22 },
  },
} as const;

// --- CODE ---
/**
 * One question and its answer.
 */
interface Question {
  question: string;
  answer: string;
  // a page with more, shown under the answer
  link?: { to: string; label: string };
}

/**
 * The questions as schema.org data, for search engines.
 *
 * @returns {string} The FAQPage json.
 */
function faqSchema(): string {

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: QUESTIONS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  });
}

/**
 * Render the questions and answers.
 *
 * @returns {JSX.Element} The section.
 */
export function Faq() {

  return (
    <section className={styles.faq} aria-labelledby="faq-title">
      <motion.h2
        id="faq-title"
        className={styles.title}
        initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
        whileInView={{ opacity: 1, scale: 1, rotate: -1.5 }}
        viewport={VIEWPORT}
        transition={{ type: 'spring', stiffness: 320, damping: 14 }}
      >
        Questions?
      </motion.h2>

      <motion.div
        className={styles.sheet}
        variants={SHEET}
        initial="hidden"
        whileInView="shown"
        viewport={VIEWPORT}
      >
        <Paper>
          <dl className={styles.list}>
            {QUESTIONS.map((item) => (
              <motion.div
                key={item.question}
                className={styles.item}
                variants={ANSWER}
              >
                <dt>{item.question}</dt>
                <dd>
                  {item.answer}
                  {item.link && (
                    <>
                      {' '}
                      <Link to={item.link.to} className={styles.more}>
                        {item.link.label}
                      </Link>
                    </>
                  )}
                </dd>
              </motion.div>
            ))}
          </dl>
        </Paper>
      </motion.div>

      <script
        type="application/ld+json"
        // the data is ours, not the visitor's: nothing to inject
        dangerouslySetInnerHTML={{ __html: faqSchema() }}
      />
    </section>
  );
}
