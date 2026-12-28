/**
 * The browser tab's title, kept in step with the page shown.
 */

// --- IMPORTS ---
import { useEffect } from 'react';

// --- CODE ---
/**
 * Show a title in the browser tab while the page is on screen.
 *
 * @param {string} title The title.
 *
 * @returns {void}
 */
export function usePageTitle(title: string): void {

  // NOTE: a rendered <title> would land after the one in the served html,
  //       and the browser reads the first
  useEffect(() => {
    document.title = title;
  }, [title]);
}
