/**
 * Build plugin: one html file per public page, plus the not found page, an
 * empty shell for rooms, and the sitemap.
 *
 * The site is a single page app: without this, every url would get the
 * home's html, title and canonical link, and search engines would take
 * every page for a copy of the home. Pages marked to prerender also get
 * their content, rendered by the app itself in node, so crawlers that run
 * no scripts (the AI ones) read the page, not an empty root.
 */

// --- IMPORTS ---
import { CHALLENGE_SHELL } from './src/shared/pages.ts';
import { NOT_FOUND } from './src/shared/pages.ts';
import { ROOM_SHELL } from './src/shared/pages.ts';
import { PAGES } from './src/shared/pages.ts';
import { SITE_URL } from './src/shared/pages.ts';
import type { Page } from './src/shared/pages.ts';
import react from '@vitejs/plugin-react';
import { mkdirSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { rmSync } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { join } from 'node:path';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import type { Plugin } from 'vite';

// --- GLOBALS ---
// renders a path to the html of its page
const SERVER_ENTRY = 'src/entry-server.tsx';

// --- CODE ---
/**
 * Renders a page's content to html.
 */
type Render = (path: string) => string;

/**
 * Write the pages' html files and the sitemap once the build is done.
 *
 * @returns {Plugin} The plugin.
 */
export function pagesPlugin(): Plugin {

  let root = process.cwd();
  let outDir = 'dist';

  return {
    name: 'code-royale-pages',

    // the browser build only: not the server one it starts itself
    apply: (config, env) => env.command === 'build' && !config.build?.ssr,

    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
    },

    async closeBundle() {

      const shell = readFileSync(join(outDir, 'index.html'), 'utf8');
      const serverDir = join(root, 'node_modules', '.cache', 'prerender');
      const render = await serverRender(root, serverDir);

      for (const page of PAGES) {

        // the home keeps index.html's head as written
        let html = page.path === '/' ? shell : pageHtml(shell, page);

        if (page.prerender) {
          html = withContent(html, render(page.path));
        }

        write(join(outDir, page.path, 'index.html'), html);
      }

      // rooms: the app alone, never the home's content for a moment, under
      // a head that reads as an invite
      write(join(outDir, 'app.html'), shellHtml(shell, ROOM_SHELL));
      write(join(outDir, 'challenge.html'), shellHtml(shell, CHALLENGE_SHELL));
      write(join(outDir, '404.html'), notFoundHtml(shell));
      write(join(outDir, 'sitemap.xml'), sitemap(PAGES));

      // only now: a page may have loaded a chunk of it while rendering
      rmSync(serverDir, { recursive: true, force: true });
    },
  };
}

/**
 * Build the app for node and load its renderer.
 *
 * @param {string} root The frontend folder.
 * @param {string} outDir Where to build it: inside node_modules, so
 *                        anything left unbundled still resolves.
 *
 * @returns {Promise<Render>} Renders a path to its page's html.
 */
async function serverRender(root: string, outDir: string): Promise<Render> {

  await build({
    configFile: false,
    root,
    logLevel: 'warn',
    plugins: [react()],
    // one file with every dependency: nothing to install next to it
    ssr: { noExternal: true },
    build: { ssr: SERVER_ENTRY, outDir, emptyOutDir: true },
  });

  const entry = pathToFileURL(join(outDir, 'entry-server.js')).href;
  const module = await import(entry) as { render: Render };

  return module.render;
}

/**
 * Put a page's rendered content inside the html's root element, for the
 * app to replace once it starts. Its noscript summary goes: the page
 * itself is there now, and two headings would compete.
 *
 * @param {string} html The page's html.
 * @param {string} content The rendered content.
 *
 * @returns {string} The html with the content in.
 */
export function withContent(html: string, content: string): string {

  const rendered = replaceOnce(
    html,
    /<div id="root"><\/div>/,
    `<div id="root">${content}</div>`,
  );

  return replaceOnce(
    rendered,
    /<noscript>[\s\S]*?<\/noscript>/,
    '<noscript><p>The game needs JavaScript to run.</p></noscript>',
  );
}

/**
 * The home's html, rewritten for another page.
 *
 * @param {string} home The built index.html.
 * @param {Page} page The page.
 *
 * @returns {string} The page's html.
 */
export function pageHtml(home: string, page: Page): string {

  const url = `${SITE_URL}${page.path}`;
  const description = escape(page.description ?? '');
  const title = escape(page.title);

  let html = home;

  html = replaceOnce(
    html,
    /<title>[\s\S]*?<\/title>/,
    `<title>${title}</title>`,
  );
  html = replaceMeta(html, 'name="description"', description);
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${url}" />`,
  );
  html = replaceMeta(html, 'property="og:url"', url);
  html = replaceMeta(html, 'property="og:title"', title);
  html = replaceMeta(html, 'property="og:description"', description);

  // the home's picture, unless the page has its own
  if (page.image) {
    html = replaceMeta(
      html,
      'property="og:image"',
      `${SITE_URL}${page.image.path}`,
    );
    html = replaceMeta(html, 'property="og:image:alt"', escape(page.image.alt));
  }

  html = replaceOnce(
    html,
    /<noscript>[\s\S]*?<\/noscript>/,
    noscript(page),
  );

  return html;
}

/**
 * The html served for unknown urls: the app, which shows its not found
 * page, under a head search engines never index.
 *
 * @param {string} home The built index.html.
 *
 * @returns {string} The not found html.
 */
export function notFoundHtml(home: string): string {

  // and keep it out of the index
  return replaceOnce(
    shellHtml(home, NOT_FOUND),
    /<\/title>/,
    '</title>\n    <meta name="robots" content="noindex" />',
  );
}

/**
 * The home's html for urls that share it, with no canonical link: each url
 * is its own page, or none, and the app sets the link once it knows.
 *
 * @param {string} home The built index.html.
 * @param {Page} page The shared head.
 *
 * @returns {string} The html.
 */
export function shellHtml(home: string, page: Page): string {

  const html = pageHtml(home, page);

  return replaceOnce(
    html.replace(/\s*<meta property="og:url" content="[^"]*" \/>/, ''),
    /\s*<link rel="canonical" href="[^"]*" \/>/,
    '',
  );
}

/**
 * The sitemap of the given pages.
 *
 * @param {Page[]} pages The pages.
 *
 * @returns {string} The sitemap xml.
 */
export function sitemap(pages: Page[]): string {

  const urls = pages.map((page) => [
    '  <url>',
    `    <loc>${SITE_URL}${page.path}</loc>`,
    '  </url>',
  ].join('\n'));

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * What crawlers that run no scripts read on a page.
 *
 * @param {Page} page The page.
 *
 * @returns {string} The noscript element.
 */
function noscript(page: Page): string {

  return [
    '<noscript>',
    `      <h1>${escape(page.title)}</h1>`,
    `      <p>${escape(page.description ?? '')}</p>`,
    `      <p><a href="${SITE_URL}/">Play Code Royale</a></p>`,
    '      <p>The game needs JavaScript to run.</p>',
    '    </noscript>',
  ].join('\n');
}

/**
 * Set the content of one meta tag, written on one or more lines.
 *
 * @param {string} html The html.
 * @param {string} key The attribute naming the tag, e.g. name="description".
 * @param {string} content The new content, already escaped.
 *
 * @returns {string} The html with the tag changed.
 */
function replaceMeta(html: string, key: string, content: string): string {

  const tag = new RegExp(
    `<meta\\s+${key}\\s+content="[^"]*"\\s*/>`,
  );

  return replaceOnce(html, tag, `<meta ${key} content="${content}" />`);
}

/**
 * Replace the one match of a pattern.
 *
 * @param {string} html The html.
 * @param {RegExp} pattern What to replace; must match exactly once.
 * @param {string} value The replacement.
 *
 * @returns {string} The html with it replaced.
 *
 * @throws {Error} When the pattern does not match exactly once, so a
 *                 change to index.html fails the build instead of
 *                 shipping a wrong head.
 */
function replaceOnce(html: string, pattern: RegExp, value: string): string {

  const global = new RegExp(pattern.source, 'g');
  const count = html.match(global)?.length ?? 0;

  if (count !== 1) {
    throw new Error(`index.html: ${count} matches for ${pattern.source}`);
  }

  // a function, so a $ in the value is taken as is
  return html.replace(pattern, () => value);
}

/**
 * Escape text for an html attribute or element.
 *
 * @param {string} text The text.
 *
 * @returns {string} The escaped text.
 */
function escape(text: string): string {

  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * Write a file, making its folder first.
 *
 * @param {string} path The file path.
 * @param {string} content What to write.
 *
 * @returns {void}
 */
function write(path: string, content: string): void {

  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}
