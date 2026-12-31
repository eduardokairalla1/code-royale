/**
 * Challenge page helpers.
 */

// --- IMPORTS ---
import type { ChallengeDifficulty } from '../room/room.types.ts';
import type { ChallengeSummary } from './challenges.api.ts';

// --- CODE ---
/**
 * How many challenges each difficulty has.
 *
 * @param {ChallengeSummary[]} challenges The catalog.
 *
 * @returns {Record<ChallengeDifficulty, number>} The counts.
 */
export function countByDifficulty(
  challenges: ChallengeSummary[],
): Record<ChallengeDifficulty, number> {

  const counts = { easy: 0, medium: 0, hard: 0 };

  for (const challenge of challenges) {
    counts[challenge.difficulty] += 1;
  }

  return counts;
}
