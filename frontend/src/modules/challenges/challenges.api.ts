/**
 * The public challenge catalog: what the challenge pages show.
 */

// --- IMPORTS ---
import { request } from '../../shared/http.ts';
import type { Challenge } from '../room/room.types.ts';
import type { ChallengeDifficulty } from '../room/room.types.ts';

// --- CODE ---
/**
 * A challenge in the catalog: enough to list it and link to it.
 */
export interface ChallengeSummary {
  id: string;
  title: string;
  difficulty: ChallengeDifficulty;
  // github username of whoever wrote it, null for the original ones
  author: string | null;
}

/**
 * Fetch every challenge, easiest first.
 *
 * @returns {Promise<ChallengeSummary[]>} The catalog.
 *
 * @throws {ApiError} When the backend cannot be reached.
 */
export function fetchChallenges(): Promise<ChallengeSummary[]> {
  return request<ChallengeSummary[]>('GET', '/challenges');
}

/**
 * Fetch one challenge as players see it: statement and examples.
 *
 * @param {string} id The challenge's id.
 *
 * @returns {Promise<Challenge>} The challenge.
 *
 * @throws {ApiError} When it does not exist or the backend cannot be
 *                    reached.
 */
export function fetchChallenge(id: string): Promise<Challenge> {
  return request<Challenge>('GET', `/challenges/${encodeURIComponent(id)}`);
}
