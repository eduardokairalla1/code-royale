/**
 * Challenge http routes: the public catalog, for the site's challenge pages.
 */

// --- IMPORTS ---
import type { ChallengeService } from './challenge.service.js';
import { toChallengeSummary } from './challenge.utils.js';
import type { FastifyInstance } from 'fastify';

// --- GLOBALS ---
// the catalog only changes with a deploy: let browsers and the cdn keep it
const CACHE_CONTROL = 'public, max-age=300';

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
}
