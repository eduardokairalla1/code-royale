/**
 * Build plugin: one html file per public page, plus the not found page and
 * the sitemap.
 *
 * The site is a single page app: without this, every url would get the
 * home's html, title and canonical link, and search engines would take
 * every page for a copy of the home.
 */

// --- IMPORTS ---
import { NOT_FOUND } from './src/shared/pages.ts';
import { PAGES } from './src/shared/pages.ts';
import { SITE_URL } from './src/shared/pages.ts';
import type { Page } from './src/shared/pages.ts';
import { mkdirSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { join } from 'node:path';
import type { Plugin } from 'vite';

// --- CODE ---
/**
 * Write the pages' html files and the sitemap once the build is done.
 *
 * @returns {Plugin} The plugin.
 */
export function pagesPlugin(): Plugin {

  let outDir = 'dist';

  return {
    name: 'code-royale-pages',
    apply: 'build',

    configResolved(config) {
      outDir = config.build.outDir;
    },

    closeBundle() {

      const home = readFileSync(join(outDir, 'index.html'), 'utf8');

      // the home keeps index.html as written
      for (const page of PAGES.filter((item) => item.path !== '/')) {
        write(join(outDir, page.path, 'index.html'), pageHtml(home, page));
      }

      write(join(outDir, '404.html'), notFoundHtml(home));
      write(join(outDir, 'sitemap.xml'), sitemap(PAGES));
    },
  };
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

  const html = pageHtml(home, NOT_FOUND);

  // no url of its own: drop the links to one, and keep it out of the index
  return replaceOnce(
    html.replace(/\s*<meta property="og:url" content="[^"]*" \/>/, ''),
    /\s*<link rel="canonical" href="[^"]*" \/>/,
    '\n    <meta name="robots" content="noindex" />',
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
