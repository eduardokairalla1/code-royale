/**
 * Challenge catalog, loaded from the json files in backend/challenges.
 */

// --- IMPORTS ---
import { LANGUAGES } from '../language/language.catalog.js';
import { CHALLENGE_DIFFICULTIES } from './challenge.types.js';
import type { Challenge } from './challenge.types.js';
import type { ChallengeDifficulty } from './challenge.types.js';
import { randomInt } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

// --- GLOBALS ---
// same depth from src/ and dist/, so it works in both
const CHALLENGES_DIR = new URL('../../../challenges/', import.meta.url);

const caseSchema = z.object({
  input: z.string(),
  output: z.string(),
});

// a github username: letters, digits and single hyphens, 39 at most
const GITHUB_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

const solutionSchema = z.object({
  language: z.enum(LANGUAGES.map((language) => language.id)),
  code: z.string().trim().min(1),
});

const challengeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  difficulty: z.enum(CHALLENGE_DIFFICULTIES),
  timeLimitSeconds: z.number().int().positive(),
  examples: z.array(caseSchema).min(1),
  tests: z.array(caseSchema).min(1),
  author: z.string().regex(GITHUB_USERNAME).optional(),
  solution: solutionSchema.optional(),
});

// --- CODE ---
/**
 * Holds every challenge in memory and picks one for each round.
 */
export class ChallengeService {

  /**
   * Create the service. Use ChallengeService.load() instead.
   *
   * @param {Challenge[]} challenges Every available challenge.
   */
  private constructor(private readonly challenges: Challenge[]) {}

  /**
   * Read and validate every challenge file, failing fast on boot.
   *
   * @param {URL} directory Where the json files are, backend/challenges by
   *                        default.
   *
   * @returns {ChallengeService} The loaded catalog.
   *
   * @throws {Error} When a file is invalid, an id repeats or none exist.
   */
  static load(directory: URL = CHALLENGES_DIR): ChallengeService {

    const files = readdirSync(directory)
      .filter((file) => file.endsWith('.json'))
      .sort();

    const challenges: Challenge[] = [];

    for (const file of files) {
      const raw = readFileSync(new URL(file, directory), 'utf8');
      const result = challengeSchema.safeParse(JSON.parse(raw));

      // invalid file: stop and say which one
      if (!result.success) {
        throw new Error(
          `Invalid challenge "${file}":\n${z.prettifyError(result.error)}`,
        );
      }

      // ids must be unique, rooms remember them
      if (challenges.some((challenge) => challenge.id === result.data.id)) {
        throw new Error(`Duplicated challenge id "${result.data.id}"`);
      }

      challenges.push(result.data);
    }

    if (challenges.length === 0) {
      throw new Error('No challenges found');
    }

    return new ChallengeService(challenges);
  }

  /**
   * Find a challenge by its id.
   *
   * @param {string} id The challenge id.
   *
   * @returns {Challenge | null} The challenge, or null when missing.
   */
  find(id: string): Challenge | null {
    return this.challenges.find((challenge) => challenge.id === id) ?? null;
  }

  /**
   * Every challenge, easiest first, then by title.
   *
   * @returns {Challenge[]} The challenges.
   */
  list(): Challenge[] {

    return [...this.challenges].sort((a, b) => {
      return CHALLENGE_DIFFICULTIES.indexOf(a.difficulty)
        - CHALLENGE_DIFFICULTIES.indexOf(b.difficulty)
        || a.title.localeCompare(b.title, 'en');
    });
  }

  /**
   * How many challenges there are.
   *
   * @returns {number} The number of challenges.
   */
  get count(): number {
    return this.challenges.length;
  }

  /**
   * Tell whether any challenge has one of the difficulties.
   *
   * @param {ChallengeDifficulty[]} difficulties The difficulties wanted.
   *
   * @returns {boolean} True when at least one challenge matches.
   */
  hasAny(difficulties: ChallengeDifficulty[]): boolean {
    return this.challenges.some(
      (challenge) => difficulties.includes(challenge.difficulty),
    );
  }

  /**
   * Pick a random challenge of the difficulties, avoiding the ones already
   * played.
   *
   * @param {string[]} playedIds Ids the room already played.
   * @param {ChallengeDifficulty[]} difficulties The difficulties allowed.
   *
   * @returns {Challenge | null} The picked challenge, null when none has
   *                             the difficulties.
   */
  pickRandom(
    playedIds: string[],
    difficulties: ChallengeDifficulty[],
  ): Challenge | null {

    const allowed = this.challenges.filter(
      (challenge) => difficulties.includes(challenge.difficulty),
    );

    const unplayed = allowed.filter(
      (challenge) => !playedIds.includes(challenge.id),
    );

    // every allowed challenge played: allow repeats
    const pool = unplayed.length > 0 ? unplayed : allowed;

    if (pool.length === 0) {
      return null;
    }

    return pool[randomInt(pool.length)] as Challenge;
  }
}
