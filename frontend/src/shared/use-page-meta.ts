/**
 * Set the head of a page whose content arrives after it loads, like a
 * challenge's: its description, canonical link and whether to index it.
 *
 * Its html shell has none of these, so the page fills them in once it knows
 * them. Search engines that run scripts read the result.
 */

// --- IMPORTS ---
import { SITE_URL } from './pages.ts';
import { useEffect } from 'react';

// --- CODE ---
/**
 * The head of a page.
 */
export interface PageMeta {
  description: string;
  // the page's own path; left out when it has no url to index
  path?: string;
  // keep it out of search results, e.g. an unknown challenge
  noindex?: boolean;
}

/**
 * Put a page's description, canonical link and robots rule in the head,
 * and take them back out when it leaves.
 *
 * @param {PageMeta | null} meta The page's head, null until it is known.
 *
 * @returns {void}
 */
export function usePageMeta(meta: PageMeta | null): void {

  const description = meta?.description;
  const path = meta?.path;
  const noindex = meta?.noindex ?? false;

  useEffect(() => {

    if (description === undefined) {
      return;
    }

    const undo = [
      setTag('meta[name="description"]', 'meta', 'content', description, {
        name: 'description',
      }),
      setTag('meta[property="og:description"]', 'meta', 'content',
        description, { property: 'og:description' }),
    ];

    if (path !== undefined) {
      const url = SITE_URL + path;

      undo.push(
        setTag('link[rel="canonical"]', 'link', 'href', url, {
          rel: 'canonical',
        }),
        setTag('meta[property="og:url"]', 'meta', 'content', url, {
          property: 'og:url',
        }),
      );
    }

    if (noindex) {
      undo.push(setTag('meta[name="robots"]', 'meta', 'content', 'noindex', {
        name: 'robots',
      }));
    }

    return () => {
      undo.reverse().forEach((restore) => restore());
    };
  }, [description, path, noindex]);
}

/**
 * Set an attribute of a head tag, adding the tag when missing.
 *
 * @param {string} selector Finds the tag.
 * @param {string} tagName The tag to add when missing.
 * @param {string} attribute The attribute to set.
 * @param {string} value Its value.
 * @param {Record<string, string>} identity What the added tag is, e.g.
 *                                          its name.
 *
 * @returns {Function} Puts the head back as it was.
 */
function setTag(
  selector: string,
  tagName: string,
  attribute: string,
  value: string,
  identity: Record<string, string>,
): () => void {

  const found = document.head.querySelector(selector);

  // there already: change it, and change it back later
  if (found) {
    const before = found.getAttribute(attribute);

    found.setAttribute(attribute, value);

    return () => {
      if (before === null) {
        found.removeAttribute(attribute);
      } else {
        found.setAttribute(attribute, before);
      }
    };
  }

  const added = document.createElement(tagName);

  for (const [key, item] of Object.entries(identity)) {
    added.setAttribute(key, item);
  }
  added.setAttribute(attribute, value);
  document.head.append(added);

  return () => added.remove();
}
