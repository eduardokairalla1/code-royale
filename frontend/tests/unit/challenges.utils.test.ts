/**
 * Challenge page helpers: counts.
 */

// --- IMPORTS ---
import {
  countByDifficulty,
} from '../../src/modules/challenges/challenges.utils.ts';
import { describe } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';

// --- CODE ---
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
