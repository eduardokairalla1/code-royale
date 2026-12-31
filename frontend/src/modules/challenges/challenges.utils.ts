/**
 * Challenge page helpers.
 */

// --- IMPORTS ---
import type { ChallengeDifficulty } from '../room/room.types.ts';
import type { ChallengeSummary } from './challenges.api.ts';

// --- GLOBALS ---
// search results cut descriptions around here
const DESCRIPTION_LENGTH = 155;

// --- CODE ---
/**
 * A short description of a challenge, for search results and previews:
 * what it is, then its statement, which often opens with the input.
 *
 * @param {string} title The challenge's title.
 * @param {string} difficulty How hard it is, as shown, e.g. "Easy".
 * @param {string} statement The challenge's statement.
 *
 * @returns {string} The description, on one line, cut at a word.
 */
export function describeChallenge(
  title: string,
  difficulty: string,
  statement: string,
): string {

  const kind = `${difficulty.toLowerCase()} coding challenge`;
  const article = /^[aeiou]/.test(kind) ? 'an' : 'a';
  const text = `${title}, ${article} ${kind}: ${statement}`
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= DESCRIPTION_LENGTH) {
    return text;
  }

  const cut = text.slice(0, DESCRIPTION_LENGTH - 1);
  const word = cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.;:]+$/, '');

  return `${word}…`;
}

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
