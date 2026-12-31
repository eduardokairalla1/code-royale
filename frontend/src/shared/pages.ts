/**
 * The site's public pages, as search engines and link previews see them.
 *
 * The build writes one html file per page from this list, so each url has
 * its own title, description and canonical link before any script runs,
 * and, for the pages marked so, its content too: AI crawlers run no
 * scripts, and would otherwise read an empty page.
 */

// --- GLOBALS ---
export const SITE_URL = 'https://coderoyale.app';

const SITE_NAME = 'Code Royale';

// what link previews of challenges show
const CHALLENGE_IMAGE = {
  path: '/og-challenge.png',
  alt: 'Can you solve it first? A coding challenge to race your friends on.',
};

// NOTE: the home's head is written by hand in index.html: keep its title
//       in step with this one
export const PAGES: Page[] = [
  {
    path: '/',
    title: 'Code Royale: a multiplayer coding game to play with friends',
    prerender: true,
  },
  {
    path: '/challenges',
    title: `Coding challenges · ${SITE_NAME}`,
    description: 'Every coding challenge in Code Royale, from easy to hard: '
      + 'strings, math, arrays, graphs and dynamic programming. Read one, '
      + 'then race your friends to solve it.',
    prerender: true,
    image: CHALLENGE_IMAGE,
  },
  {
    path: '/create',
    title: `Create a challenge · ${SITE_NAME}`,
    description: 'Write a coding challenge for Code Royale: a statement, '
      + 'examples and hidden tests, checked against your own solution, then '
      + 'sent to the game as a pull request on GitHub.',
  },
  {
    path: '/about',
    title: `Who made this · ${SITE_NAME}`,
    description: 'Who made Code Royale and why: a free, open source '
      + 'multiplayer coding game, built to play with friends and now a '
      + 'community project.',
    prerender: true,
  },
  {
    path: '/privacy',
    title: `Privacy · ${SITE_NAME}`,
    description: 'What Code Royale keeps about players, for how long and '
      + 'why: no accounts, no cookies, no trackers, and anonymous metrics '
      + 'for 12 months.',
    prerender: true,
  },
];

// served for every challenge's url, until the page fetches the challenge
// and fills in its own title, description and canonical link
// NOTE: link previews read this head, never the challenge's: they run no
//       scripts
export const CHALLENGE_SHELL: Page = {
  path: '/challenges/',
  title: `A coding challenge · ${SITE_NAME}`,
  description: 'Can you solve it first? Read the challenge, then race your '
    + 'friends on it: same clock, hidden tests. Free, no account.',
  image: CHALLENGE_IMAGE,
};

// served for every room's url: an invite link's preview
export const ROOM_SHELL: Page = {
  path: '/game/',
  title: `You're invited to a room · ${SITE_NAME}`,
  description: 'Open the link, pick a name and join the round: same coding '
    + 'challenge, same clock, and the most hidden tests passed takes the '
    + 'crown. Free, no account.',
  image: {
    path: '/og-room.png',
    alt: "You're invited to a Code Royale room.",
  },
};

// served for any url that is not a page; never indexed
export const NOT_FOUND: Page = {
  path: '/404',
  title: `Page not found · ${SITE_NAME}`,
  description: 'This page does not exist. Code Royale is a free '
    + 'multiplayer coding game to play with friends.',
};

// --- CODE ---
/**
 * A public page of the site.
 */
export interface Page {
  path: string;
  title: string;
  // left out for the home, whose head index.html holds
  description?: string;
  // render its content into the html at build time; left out for pages
  // that need the browser, like the creator and its editor
  prerender?: boolean;
  // the picture link previews show, 1200 by 630; the home's when left out
  image?: { path: string; alt: string };
}

/**
 * The title of a page, as the browser tab shows it.
 *
 * @param {string} path The page's path.
 *
 * @returns {string} Its title, or the not found one for an unknown path.
 */
export function pageTitle(path: string): string {
  return PAGES.find((page) => page.path === path)?.title ?? NOT_FOUND.title;
}

/**
 * The title of a room's tab.
 *
 * @param {string} code The room code.
 *
 * @returns {string} The title.
 */
export function roomTitle(code: string): string {
  return `Room ${code} · ${SITE_NAME}`;
}

/**
 * The title of a challenge's page.
 *
 * @param {string} title The challenge's title.
 * @param {string} difficulty How hard it is, as shown, e.g. "Easy".
 *
 * @returns {string} Its title.
 */
export function challengeTitle(title: string, difficulty: string): string {
  const kind = `${difficulty.toLowerCase()} coding challenge`;

  return `${title}: ${kind} · ${SITE_NAME}`;
}
