/**
 * Room http routes.
 */

// --- IMPORTS ---
import { parseInput } from '../../shared/validation.js';
import type { JoinResult } from './room.service.js';
import type { RoomService } from './room.service.js';
import { toPublicRoom } from './room.utils.js';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

// --- GLOBALS ---
const createRoomSchema = z.object({
  name: z.string().trim().min(1).max(20),
  // the browser's anonymous id; a bad one is dropped, never refused
  visitorId: z.uuid().nullish().catch(null),
  visibility: z.enum(['public', 'private']).default('public'),
  password: z.string().trim().min(1).max(50).optional().nullable(),
}).superRefine((value, ctx) => {
  if (value.visibility === 'private' && !value.password) {
    ctx.addIssue({ code: 'custom', message: 'Password required', path: ['password'] });
  }
});

const joinRoomSchema = z.object({
  name: z.string().trim().min(1).max(20),
  // the browser's anonymous id; a bad one is dropped, never refused
  visitorId: z.uuid().nullish().catch(null),
  password: z.string().trim().min(1).max(50).optional().nullable(),
});

const roomParamsSchema = z.object({
  code: z.string().trim().min(1).max(10),
});

// --- CODE ---
/**
 * Options received by the room routes plugin.
 */
interface RoomRoutesOptions {
  roomService: RoomService;
}

/**
 * Build the join response: the token only goes to the player themself.
 *
 * @param {JoinResult} result The room and the player that entered it.
 *
 * @returns The public room plus the player's id and token.
 */
function toJoinResponse({ room, player }: JoinResult) {

  return {
    room: toPublicRoom(room),
    player: {
      id: player.id,
      token: player.token,
    },
  };
}

/**
 * The request's log fields: who entered which room, never the token.
 *
 * @param {JoinResult} result The room and the player that entered it.
 *
 * @returns The room code and the player id.
 */
function joinFields({ room, player }: JoinResult) {
  return { room_code: room.code, player_id: player.id };
}

/**
 * Register the room routes.
 *
 * @param {FastifyInstance} app The Fastify instance.
 * @param {RoomRoutesOptions} options The plugin options.
 *
 * @returns {Promise<void>}
 */
export async function roomRoutes(
  app: FastifyInstance,
  { roomService }: RoomRoutesOptions,
): Promise<void> {

  // create a room, the caller becomes the host
  app.post('/rooms', async (request, reply) => {
    const { name, visitorId, visibility, password } = parseInput(
      createRoomSchema,
      request.body,
    );

    const result = await roomService.create(name, visitorId ?? null, {
      visibility,
      password: password ?? null,
    });

    request.wideEvent?.set(joinFields(result));

    return reply.status(201).send(toJoinResponse(result));
  });

  // look up a room, e.g. before showing the join screen
  app.get('/rooms/:code', async (request, reply) => {
    const { code } = parseInput(roomParamsSchema, request.params);

    request.wideEvent?.set({ room_code: code });

    const room = await roomService.getOrThrow(code);

    return reply.status(200).send(toPublicRoom(room));
  });

  // join an existing room
  app.post('/rooms/:code/join', async (request, reply) => {
    const { code } = parseInput(roomParamsSchema, request.params);
    const { name, visitorId, password } = parseInput(joinRoomSchema, request.body);

    request.wideEvent?.set({ room_code: code });

    const result = await roomService.join(code, name, visitorId ?? null, password ?? null);

    request.wideEvent?.set(joinFields(result));

    return reply.status(200).send(toJoinResponse(result));
  });
}
