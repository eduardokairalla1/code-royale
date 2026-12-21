/**
 * Rooms to and from the json kept in Redis.
 */

// --- IMPORTS ---
import { deriveId } from '../../shared/ids.js';
import { CHALLENGE_DIFFICULTIES } from '../challenge/challenge.types.js';
import type { Challenge } from '../challenge/challenge.types.js';
import type { ChallengeDifficulty } from '../challenge/challenge.types.js';
import type { Draft } from '../game/game.types.js';
import type { PlayerResult } from '../game/game.types.js';
import type { Player } from './room.types.js';
import type { Room } from './room.types.js';
import type { RoomStatus } from './room.types.js';
import type { RoomVisibility } from './room.types.js';

// --- CODE ---
/**
 * Finds a challenge by id: rounds keep the id, not the whole challenge.
 */
export type ChallengeLookup = (id: string) => Challenge | null;

/**
 * A round as stored: maps become entry lists, the challenge its id.
 */
interface StoredRound {
  // missing on rounds stored before rounds had an id
  id?: string;
  challengeId: string;
  startedAt: number;
  endsAt: number;
  results: [string, PlayerResult][];
  submissions: [string, Draft][];
}

/**
 * A room as stored.
 */
interface StoredRoom {
  // missing on rooms stored before rooms had an id
  id?: string;
  code: string;
  hostId: string;
  status: RoomStatus;
  visibility?: RoomVisibility;
  password?: string | null;
  // in join order, which picks the next host; visitorId missing on old ones
  players: (Omit<Player, 'visitorId'> & { visitorId?: string | null })[];
  round: StoredRound | null;
  playedChallengeIds: string[];
  // missing on rooms stored before the filter existed
  difficulties?: ChallengeDifficulty[];
  createdAt: number;
  version: number;
}

/**
 * Turn a room into json.
 *
 * @param {Room} room The room.
 *
 * @returns {string} The json to store.
 */
export function serializeRoom(room: Room): string {

  const round = room.round;

  const stored: StoredRoom = {
    id: room.id,
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    visibility: room.visibility,
    password: room.password,
    players: [...room.players.values()],
    round: round && {
      id: round.id,
      challengeId: round.challenge.id,
      startedAt: round.startedAt,
      endsAt: round.endsAt,
      results: [...round.results.entries()],
      submissions: [...round.submissions.entries()],
    },
    playedChallengeIds: room.playedChallengeIds,
    difficulties: room.difficulties,
    createdAt: room.createdAt,
    version: room.version,
  };

  return JSON.stringify(stored);
}

/**
 * Turn stored json back into a room.
 *
 * @param {string} json The stored json.
 * @param {ChallengeLookup} findChallenge Finds the round's challenge.
 *
 * @returns {Room} The room.
 *
 * @throws {Error} When the round's challenge no longer exists.
 */
export function parseRoom(json: string, findChallenge: ChallengeLookup): Room {

  const stored = JSON.parse(json) as StoredRoom;
  const round = stored.round;

  let challenge: Challenge | null = null;

  // a challenge removed mid round leaves the round unplayable
  if (round) {
    challenge = findChallenge(round.challengeId);

    if (!challenge) {
      throw new Error(`Unknown challenge "${round.challengeId}"`);
    }
  }

  // stored before ids existed: derived from what told them apart
  const id = stored.id ?? deriveId(`room:${stored.code}:${stored.createdAt}`);

  const players = stored.players.map((player) => {
    return { ...player, visitorId: player.visitorId ?? null };
  });

  return {
    id,
    code: stored.code,
    hostId: stored.hostId,
    status: stored.status,
    visibility: stored.visibility ?? 'public',
    password: stored.password ?? null,
    players: new Map(players.map((player) => [player.id, player])),
    round: round && challenge && {
      id: round.id ?? deriveId(`round:${id}:${round.startedAt}`),
      challenge,
      startedAt: round.startedAt,
      endsAt: round.endsAt,
      results: new Map(round.results),
      submissions: new Map(round.submissions),
    },
    playedChallengeIds: stored.playedChallengeIds,
    difficulties: stored.difficulties ?? [...CHALLENGE_DIFFICULTIES],
    createdAt: stored.createdAt,
    version: stored.version,
  };
}
