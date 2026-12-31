/**
 * The challenge statement and its public examples.
 */

// --- IMPORTS ---
import { Paper } from '../../components/paper/paper.tsx';
import { DIFFICULTY_LABELS } from '../room/room.difficulties.ts';
import type { Challenge } from '../room/room.types.ts';
import styles from './problem.module.css';

// --- CODE ---
/**
 * Props of the problem.
 */
export interface ProblemProps {
  challenge: Challenge;
  // h1 where the challenge is the page itself, h2 inside a room
  heading?: 'h1' | 'h2';
}

/**
 * Render the statement and examples of a challenge.
 *
 * @param {ProblemProps} props The challenge and its heading level.
 *
 * @returns {JSX.Element} The problem sheet.
 */
export function Problem({ challenge, heading = 'h2' }: ProblemProps) {

  const Heading = heading;

  return (
    <Paper className={styles.problem}>
      <div className={styles.heading}>
        <Heading className={styles.title}>{challenge.title}</Heading>
        <span
          className={styles.difficulty}
          data-difficulty={challenge.difficulty}
        >
          {DIFFICULTY_LABELS[challenge.difficulty]}
        </span>
      </div>
      {challenge.author && (
        <p className={styles.author}>
          by{' '}
          <a
            href={`https://github.com/${challenge.author}`}
            target="_blank"
            rel="noreferrer"
          >
            @{challenge.author}
          </a>
        </p>
      )}
      <p className={styles.description}>{challenge.description}</p>

      <h3 className={styles.subtitle}>Examples</h3>
      <ol className={styles.examples}>
        {challenge.examples.map((example, index) => (
          <li key={index} className={styles.example}>
            <div>
              <span className={styles.label}>Input</span>
              <pre className={styles.io}>{example.input}</pre>
            </div>
            <div>
              <span className={styles.label}>Output</span>
              <pre className={styles.io}>{example.output}</pre>
            </div>
          </li>
        ))}
      </ol>
    </Paper>
  );
}
