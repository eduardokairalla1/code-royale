/**
 * The html written per page: its own head, the not found page and the
 * sitemap.
 */

// --- IMPORTS ---
import { notFoundHtml } from '../../pages.plugin.ts';
import { pageHtml } from '../../pages.plugin.ts';
import { shellHtml } from '../../pages.plugin.ts';
import { sitemap } from '../../pages.plugin.ts';
import { withContent } from '../../pages.plugin.ts';
import { CHALLENGE_SHELL } from '../../src/shared/pages.ts';
import { NOT_FOUND } from '../../src/shared/pages.ts';
import { ROOM_SHELL } from '../../src/shared/pages.ts';
import { PAGES } from '../../src/shared/pages.ts';
import { pageTitle } from '../../src/shared/pages.ts';
import { readFileSync } from 'node:fs';
import { describe } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';

// --- GLOBALS ---
const HOME = readFileSync(
  new URL('../../index.html', import.meta.url),
  'utf8',
);

const ABOUT = PAGES.find((page) => page.path === '/about')!;

// --- CODE ---
/**
 * The content of a meta tag.
 *
 * @param {string} html The html.
 * @param {string} key The attribute naming the tag.
 *
 * @returns {string | undefined} Its content, if the tag is there.
 */
function meta(html: string, key: string): string | undefined {

  const tag = new RegExp(`<meta\\s+${key}\\s+content="([^"]*)"`);

  return tag.exec(html)?.[1];
}

describe('pages', () => {
  it('keeps the home title in step with index.html', () => {
    expect(HOME).toContain(`<title>${pageTitle('/')}</title>`);
  });

  it('titles unknown paths as not found', () => {
    expect(pageTitle('/nowhere')).toBe(NOT_FOUND.title);
  });

  it('gives a page its own head', () => {
    const html = pageHtml(HOME, ABOUT);

    expect(html).toContain('<title>Who made this · Code Royale</title>');
    expect(html).toContain(
      '<link rel="canonical" href="https://coderoyale.app/about" />',
    );
    expect(meta(html, 'name="description"')).toBe(ABOUT.description);
    expect(meta(html, 'property="og:url"')).toBe(
      'https://coderoyale.app/about',
    );
    expect(meta(html, 'property="og:title"')).toBe(ABOUT.title);
    expect(meta(html, 'property="og:description"')).toBe(ABOUT.description);
    expect(html).toContain(`<h1>${ABOUT.title}</h1>`);
  });

  it('keeps the rest of the home html', () => {
    const html = pageHtml(HOME, ABOUT);

    expect(html).toContain('<script type="module" src="/src/main.tsx">');
    expect(html).toContain('application/ld+json');
    expect(meta(html, 'property="og:image"')).toBe(
      'https://coderoyale.app/og.png',
    );
  });

  it('escapes text that would break the html', () => {
    const html = pageHtml(HOME, {
      path: '/x',
      title: 'A & B',
      description: 'say "hi" <now>',
    });

    expect(html).toContain('<title>A &amp; B</title>');
    expect(meta(html, 'name="description"')).toBe(
      'say &quot;hi&quot; &lt;now&gt;',
    );
  });

  it('fails when index.html no longer has a tag it rewrites', () => {
    const broken = HOME.replace(/<link rel="canonical"[^>]*>/, '');

    expect(() => pageHtml(broken, ABOUT)).toThrow(/canonical/);
  });

  it('keeps the not found page out of the index', () => {
    const html = notFoundHtml(HOME);

    expect(html).toContain(`<title>${NOT_FOUND.title}</title>`);
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
  });

  it('leaves the canonical link of a shared shell to the app', () => {
    const html = shellHtml(HOME, CHALLENGE_SHELL);

    expect(html).toContain(`<title>${CHALLENGE_SHELL.title}</title>`);
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
    expect(html).not.toContain('name="robots"');
  });

  it('swaps the preview picture for a page that has its own', () => {
    const html = shellHtml(HOME, ROOM_SHELL);

    expect(html).toContain(
      'property="og:image" content="https://coderoyale.app/og-room.png"',
    );
    expect(html).toContain('content="You\'re invited to a Code Royale room."');
    expect(html).not.toContain('/og.png');
  });

  it('puts a page\'s rendered content inside the root', () => {
    const html = withContent(HOME, '<main>Hello $& friends</main>');

    expect(html).toContain(
      '<div id="root"><main>Hello $& friends</main></div>',
    );
    expect(html).not.toContain('<div id="root"></div>');
    expect(html).toContain(
      '<noscript><p>The game needs JavaScript to run.</p></noscript>',
    );
    expect(html).not.toContain('<noscript>\n');
  });

  it('lists every page in the sitemap', () => {
    const xml = sitemap(PAGES);

    for (const page of PAGES) {
      expect(xml).toContain(`<loc>https://coderoyale.app${page.path}</loc>`);
    }
    expect(xml).not.toContain('/404');
  });
});
