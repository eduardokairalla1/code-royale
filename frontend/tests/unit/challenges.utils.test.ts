/**
 * Challenge page helpers: descriptions and counts.
 */

// --- IMPORTS ---
import {
  countByDifficulty,
} from '../../src/modules/challenges/challenges.utils.ts';
import {
  describeChallenge,
} from '../../src/modules/challenges/challenges.utils.ts';
import { describe } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';

// --- CODE ---
describe('describeChallenge', () => {

  it('says what it is, then the statement, on one line', () => {
    expect(describeChallenge('Sum', 'Easy', 'Read two.\n\nPrint  the sum.'))
      .toBe('Sum, an easy coding challenge: Read two. Print the sum.');
  });

  it('cuts a long statement at a word, under the limit', () => {
    const statement = 'word, '.repeat(60);
    const description = describeChallenge('Sum', 'Hard', statement);

    expect(description).toMatch(/^Sum, a hard coding challenge: word/);
    expect(description.length).toBeLessThanOrEqual(155);
    expect(description).toMatch(/word…$/);
  });
});

describe('countByDifficulty', () => {

  it('counts each difficulty, zero when missing', () => {
    const counts = countByDifficulty([
      { id: 'a', title: 'A', difficulty: 'easy', author: null },
      { id: 'b', title: 'B', difficulty: 'easy', author: null },
      { id: 'c', title: 'C', difficulty: 'hard', author: 'ana' },
    ]);

    expect(counts).toEqual({ easy: 2, medium: 0, hard: 1 });
  });
});
