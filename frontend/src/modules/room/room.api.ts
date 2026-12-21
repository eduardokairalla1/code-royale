/**
 * Room http calls.
 */

// --- IMPORTS ---
import { request } from '../../shared/http.ts';
import { visitorId } from '../../shared/visitor.ts';
import type { JoinResponse } from './room.types.ts';
import type { Room } from './room.types.ts';
import type { RoomVisibility } from './room.types.ts';

// --- CODE ---
/**
 * Create a room, with the caller as host.
 *
 * @param {string} name The host's name.
 * @param {RoomVisibility} visibility Whether the room is public or private.
 * @param {string | null} password The room password, when private.
 *
 * @returns {Promise<JoinResponse>} The room and the host's identity.
 *
 * @throws {ApiError} When the backend refuses or cannot be reached.
 */
export function createRoom(
  name: string,
  visibility: RoomVisibility = 'public',
  password: string | null = null,
): Promise<JoinResponse> {
  return request<JoinResponse>('POST', '/rooms', {
    name,
    visitorId: visitorId(),
    visibility,
    password,
  });
}

/**
 * Look up a room by its code.
 *
 * @param {string} code The room code.
 *     
 * @returns {Promise<Room>} The room.
 *
 * @throws {ApiError} When the room does not exist.
 */
export function getRoom(code: string): Promise<Room> {
  return request<Room>('GET', `/rooms/${encodeURIComponent(code)}`);
}

/**
 * Join an existing room.
 *
 * @param {string} code The room code.
 * @param {string} name The player's name.
 *
 * @returns {Promise<JoinResponse>} The room and the player's identity.
 *
 * @throws {ApiError} When the room does not exist or is full.
 */
export function joinRoom(code: string, name: string): Promise<JoinResponse> {

  return request<JoinResponse>(
    'POST',
    `/rooms/${encodeURIComponent(code)}/join`,
    { name, visitorId: visitorId() },
  );
}
