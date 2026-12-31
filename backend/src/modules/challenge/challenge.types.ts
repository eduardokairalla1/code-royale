/**
 * Challenge types.
 */

// --- CODE ---
/**
 * How hard a challenge is.
 */
export type ChallengeDifficulty = 'easy' | 'medium' | 'hard';

/**
 * Every difficulty, from easiest to hardest.
 */
export const CHALLENGE_DIFFICULTIES: readonly ChallengeDifficulty[] = [
  'easy',
  'medium',
  'hard',
];

/**
 * An input and the output expected for it.
 */
export interface ChallengeCase {
  input: string;
  output: string;
}

/**
 * The code that solves a challenge, sent along by whoever wrote it.
 */
export interface ChallengeSolution {
  language: string;
  code: string;
}

/**
 * A coding challenge, including the hidden tests.
 */
export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: ChallengeDifficulty;
  timeLimitSeconds: number;
  examples: ChallengeCase[];
  tests: ChallengeCase[];
  // github username of whoever wrote it
  author?: string | undefined;
  solution?: ChallengeSolution | undefined;
}

/**
 * Challenge as sent to clients: no hidden tests, no solution.
 */
export interface PublicChallenge {
  id: string;
  title: string;
  description: string;
  difficulty: ChallengeDifficulty;
  timeLimitSeconds: number;
  examples: ChallengeCase[];
  author: string | null;
}

/**
 * A challenge in the public catalog: enough to list it and link to it.
 */
export interface ChallengeSummary {
  id: string;
  title: string;
  difficulty: ChallengeDifficulty;
  author: string | null;
}
