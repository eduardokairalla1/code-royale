/**
 * Every challenge in the game, to browse before playing.
 *
 * The list comes from the backend once the page loads; the intro does not,
 * so crawlers that run no scripts still learn what the page is about.
 */

// --- IMPORTS ---
import { Button } from '../../components/button/button.tsx';
import { Logo } from '../../components/logo/logo.tsx';
import { Paper } from '../../components/paper/paper.tsx';
import { Scribble } from '../../components/scribble/scribble.tsx';
import { pageTitle } from '../../shared/pages.ts';
import { usePageTitle } from '../../shared/use-page-title.ts';
import { DIFFICULTIES } from '../room/room.difficulties.ts';
import { DIFFICULTY_LABELS } from '../room/room.difficulties.ts';
import type { ChallengeDifficulty } from '../room/room.types.ts';
import { fetchChallenges } from './challenges.api.ts';
import type { ChallengeSummary } from './challenges.api.ts';
import styles from './challenges.module.css';
import { countByDifficulty } from './challenges.utils.ts';
import { AnimatePresence } from 'motion/react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

// --- GLOBALS ---
// cards come in one after the other, but the last ones never wait long
const CARD_STAGGER = 0.025;
const CARD_STAGGER_MAX = 0.5;

// --- CODE ---
/**
 * Which challenges the list shows.
 */
type Filter = ChallengeDifficulty | 'all';

/**
 * Render the challenge catalog.
 *
 * @returns {JSX.Element} The page.
 */
export function ChallengesPage() {

  usePageTitle(pageTitle('/challenges'));

  const [challenges, setChallenges] = useState<ChallengeSummary[] | null>(
    null,
  );
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState<Filter>('all');

  // reached from a link: start at the top, not where the link was
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {

    let active = true;

    fetchChallenges()
      .then((loaded) => {
        if (active) {
          setChallenges(loaded);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  /**
   * Ask for the list again after a failure.
   *
   * @returns {void}
   */
  function retry(): void {

    setFailed(false);
    setAttempt((current) => current + 1);
  }

  const shown = challenges?.filter((challenge) => {
    return filter === 'all' || challenge.difficulty === filter;
  });

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.home} aria-label="Back to home">
          <Logo size="sm" />
        </Link>
      </header>

      <motion.main
        className={styles.main}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      >
        <div className={styles.intro}>
          <h1 className={styles.title}>Challenges</h1>
          <p className={styles.lead}>
            Every challenge in Code Royale, from easy to hard: strings, math,
            arrays, parsing, graphs and dynamic programming. Pick one to read
            it, then <Link to="/">open a room</Link> and race your friends:
            same challenge, same clock, the most hidden tests passed wins.
          </p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {challenges === null && !failed && (
            <motion.div
              key="loading"
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
            >
              <Scribble label="Fetching the challenges..." />
            </motion.div>
          )}

          {failed && (
            <motion.div
              key="failed"
              initial={{ opacity: 0, y: 16, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <Paper>
                <div className={styles.failed}>
                  <p>The challenges did not load. Check your connection.</p>
                  <Button variant="secondary" onClick={retry}>
                    Try again
                  </Button>
                </div>
              </Paper>
            </motion.div>
          )}

          {challenges && shown && (
            <motion.div
              key="list"
              className={styles.catalog}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Filters
                challenges={challenges}
                active={filter}
                onPick={setFilter}
              />

              <motion.ul layout className={styles.list}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {shown.map((challenge, index) => (
                    <ChallengeCard
                      key={challenge.id}
                      challenge={challenge}
                      index={index}
                    />
                  ))}
                </AnimatePresence>
              </motion.ul>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.p
          className={styles.create}
          initial={{ opacity: 0, rotate: 0 }}
          animate={{ opacity: 1, rotate: -1 }}
          transition={{ delay: 0.4 }}
        >
          Missing one you like?{' '}
          <Link to="/create"><strong>Write it for the game →</strong></Link>
        </motion.p>
      </motion.main>
    </div>
  );
}

/**
 * Props of a challenge's card.
 */
interface ChallengeCardProps {
  challenge: ChallengeSummary;
  // its place in the list, for when it comes in and how it tilts
  index: number;
}

/**
 * Render a challenge as an index card that links to its page.
 *
 * @param {ChallengeCardProps} props The challenge and its place.
 *
 * @returns {JSX.Element} The card.
 */
function ChallengeCard({ challenge, index }: ChallengeCardProps) {

  // a slight tilt each, like cards dropped on a desk
  const tilt = ((index % 3) - 1) * 0.6;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 18, scale: 0.94, rotate: tilt - 2 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: tilt,
        transition: {
          type: 'spring',
          stiffness: 320,
          damping: 24,
          delay: Math.min(index * CARD_STAGGER, CARD_STAGGER_MAX),
        },
      }}
      exit={{ opacity: 0, scale: 0.85, rotate: tilt + 3 }}
      whileHover={{ y: -4, rotate: 0 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 380, damping: 24 }}
    >
      <Link to={`/challenges/${challenge.id}`} className={styles.card}>
        <span className={styles.name}>{challenge.title}</span>
        <span
          className={styles.difficulty}
          data-difficulty={challenge.difficulty}
        >
          {DIFFICULTY_LABELS[challenge.difficulty]}
        </span>
        {challenge.author && (
          <span className={styles.author}>by @{challenge.author}</span>
        )}
      </Link>
    </motion.li>
  );
}

/**
 * Props of the difficulty filters.
 */
interface FiltersProps {
  challenges: ChallengeSummary[];
  active: Filter;
  onPick: (filter: Filter) => void;
}

/**
 * Render a toggle per difficulty, with how many challenges each has.
 *
 * @param {FiltersProps} props The catalog, the filter on and its setter.
 *
 * @returns {JSX.Element} The filters.
 */
function Filters({ challenges, active, onPick }: FiltersProps) {

  const counts = countByDifficulty(challenges);
  const filters: [Filter, string, number][] = [
    ['all', 'All', challenges.length],
    ...DIFFICULTIES.map((difficulty): [Filter, string, number] => [
      difficulty,
      DIFFICULTY_LABELS[difficulty],
      counts[difficulty],
    ]),
  ];

  return (
    <div className={styles.filters} role="group" aria-label="Difficulty">
      {filters.map(([id, label, count], index) => (
        <motion.button
          key={id}
          type="button"
          className={styles.filter}
          data-difficulty={id}
          aria-pressed={active === id}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2, rotate: -2 }}
          whileTap={{ scale: 0.94 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 20,
            delay: index * 0.05,
          }}
          onClick={() => onPick(id)}
        >
          {active === id && (
            <motion.span
              layoutId="challenge-filter"
              className={styles.picked}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            />
          )}
          <span className={styles.label}>
            {label} <span className={styles.count}>{count}</span>
          </span>
        </motion.button>
      ))}
    </div>
  );
}
