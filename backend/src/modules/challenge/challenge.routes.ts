/**
 * Challenge http routes: the public catalog, for the site's challenge pages.
 */

// --- IMPORTS ---
import { parseInput } from '../../shared/validation.js';
import { ChallengeNotFoundError } from './challenge.errors.js';
import type { ChallengeService } from './challenge.service.js';
import { toChallengeSummary } from './challenge.utils.js';
import { toPublicChallenge } from './challenge.utils.js';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

// --- GLOBALS ---
// the catalog only changes with a deploy: let browsers and the cdn keep it
const CACHE_CONTROL = 'public, max-age=300';

const challengeParamsSchema = z.object({
  id: z.string().trim().min(1).max(100),
});

// --- CODE ---
/**
 * Options received by the challenge routes plugin.
 */
interface ChallengeRoutesOptions {
  challengeService: ChallengeService;
}

/**
 * Register the challenge routes.
 *
 * @param {FastifyInstance} app The Fastify instance.
 * @param {ChallengeRoutesOptions} options The plugin options.
 *
 * @returns {Promise<void>}
 */
export async function challengeRoutes(
  app: FastifyInstance,
  { challengeService }: ChallengeRoutesOptions,
): Promise<void> {

  // every challenge, without its statement, easiest first
  app.get('/challenges', async (request, reply) => {

    const challenges = challengeService.list().map(toChallengeSummary);

    return reply
      .header('cache-control', CACHE_CONTROL)
      .status(200)
      .send(challenges);
  });

  // one challenge as players see it: never its tests or solution
  app.get('/challenges/:id', async (request, reply) => {

    const { id } = parseInput(challengeParamsSchema, request.params);
    const challenge = challengeService.find(id);

    if (!challenge) {
      throw new ChallengeNotFoundError();
    }

    return reply
      .header('cache-control', CACHE_CONTROL)
      .status(200)
      .send(toPublicChallenge(challenge));
  });
}
