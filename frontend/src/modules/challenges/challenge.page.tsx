/**
 * One challenge, as players see it in a round: statement and examples.
 *
 * Its own url, so a search for the problem can land here and turn into a
 * game. The hidden tests never leave the backend.
 */

// --- IMPORTS ---
import { Button } from '../../components/button/button.tsx';
import { Logo } from '../../components/logo/logo.tsx';
import { Notice } from '../../components/notice/notice.tsx';
import { Paper } from '../../components/paper/paper.tsx';
import { Scribble } from '../../components/scribble/scribble.tsx';
import { ApiError } from '../../shared/errors.ts';
import { CHALLENGE_SHELL } from '../../shared/pages.ts';
import { NOT_FOUND } from '../../shared/pages.ts';
import { challengeTitle } from '../../shared/pages.ts';
import { usePageMeta } from '../../shared/use-page-meta.ts';
import { usePageTitle } from '../../shared/use-page-title.ts';
import { Problem } from '../game/problem.tsx';
import { DIFFICULTY_LABELS } from '../room/room.difficulties.ts';
import type { Challenge } from '../room/room.types.ts';
import { fetchChallenge } from './challenges.api.ts';
import styles from './challenges.module.css';
import { describeChallenge } from './challenges.utils.ts';
import { AnimatePresence } from 'motion/react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useNavigate } from 'react-router';
import { useParams } from 'react-router';

// --- CODE ---
/**
 * Where the challenge stands: loading, shown, missing or not reachable.
 */
type State =
  | { status: 'loading' }
  | { status: 'loaded'; challenge: Challenge }
  | { status: 'missing' }
  | { status: 'failed' };

/**
 * Render a challenge's page.
 *
 * @returns {JSX.Element} The page.
 */
export function ChallengePage() {

  const { id = '' } = useParams();

  // keyed: another challenge starts over, loading
  return <ChallengeView key={id} id={id} />;
}

/**
 * Props of a challenge's view.
 */
interface ChallengeViewProps {
  id: string;
}

/**
 * Fetch a challenge and show it, with what to do next.
 *
 * @param {ChallengeViewProps} props The challenge's id.
 *
 * @returns {JSX.Element} The page.
 */
function ChallengeView({ id }: ChallengeViewProps) {

  const navigate = useNavigate();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  const challenge = state.status === 'loaded' ? state.challenge : null;

  usePageTitle(
    challenge
      ? challengeTitle(
        challenge.title,
        DIFFICULTY_LABELS[challenge.difficulty],
      )
      : state.status === 'missing' ? NOT_FOUND.title : CHALLENGE_SHELL.title,
  );

  usePageMeta(
    challenge
      ? {
        description: describeChallenge(
          challenge.title,
          DIFFICULTY_LABELS[challenge.difficulty],
          challenge.description,
        ),
        path: `/challenges/${challenge.id}`,
      }
      : state.status === 'missing'
        ? { description: NOT_FOUND.description ?? '', noindex: true }
        : null,
  );

  // reached from a link: start at the top, not where the link was
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {

    let active = true;

    fetchChallenge(id)
      .then((loaded) => {
        if (active) {
          setState({ status: 'loaded', challenge: loaded });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          const missing = error instanceof ApiError && error.status === 404;

          setState({ status: missing ? 'missing' : 'failed' });
        }
      });

    return () => {
      active = false;
    };
  }, [id, attempt]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.home} aria-label="Back to home">
          <Logo size="sm" />
        </Link>
        <Link to="/challenges" className={styles.back}>
          ← All challenges
        </Link>
      </header>

      <main className={styles.main}>
        <AnimatePresence mode="wait" initial={false}>
          {state.status === 'loading' && (
            <motion.div
              key="loading"
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
            >
              <Scribble label="Fetching the challenge..." />
            </motion.div>
          )}

          {state.status === 'missing' && (
            <motion.div
              key="missing"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <Notice
                title="Challenge not found"
                actions={(
                  <Button onClick={() => navigate('/challenges')}>
                    See every challenge
                  </Button>
                )}
              >
                No challenge has this name. It may have been renamed.
              </Notice>
            </motion.div>
          )}

          {state.status === 'failed' && (
            <motion.div
              key="failed"
              initial={{ opacity: 0, y: 16, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <Paper>
                <div className={styles.failed}>
                  <p>The challenge did not load. Check your connection.</p>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setState({ status: 'loading' });
                      setAttempt((current) => current + 1);
                    }}
                  >
                    Try again
                  </Button>
                </div>
              </Paper>
            </motion.div>
          )}

          {challenge && (
            <motion.div
              key="challenge"
              className={styles.challenge}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            >
              <Problem challenge={challenge} heading="h1" />

              <motion.div
                initial={{ opacity: 0, y: 30, rotate: -3 }}
                animate={{ opacity: 1, y: 0, rotate: -0.6 }}
                transition={{
                  type: 'spring',
                  stiffness: 200,
                  damping: 14,
                  delay: 0.25,
                }}
              >
                <Paper fill="var(--crown)" shadow={5}>
                  <div className={styles.play}>
                    <p>
                      Think you can solve it fast? Code Royale is a free
                      multiplayer coding game: open a room, share its code,
                      and race your friends on challenges like this one.
                    </p>
                    <Button size="lg" onClick={() => navigate('/')}>
                      Play with friends
                    </Button>
                  </div>
                </Paper>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
