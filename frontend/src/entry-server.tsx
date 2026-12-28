/**
 * Server entry: renders a page to html at build time, so each public page
 * ships its content, not an empty root, to crawlers that run no scripts.
 */

// --- IMPORTS ---
import { AppRoutes } from './app.tsx';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';

// --- CODE ---
/**
 * Render the page at a path.
 *
 * @param {string} path The page's path, e.g. /about.
 *
 * @returns {string} The html of the page, to go inside the root element.
 */
export function render(path: string): string {

  return renderToString(
    <StaticRouter location={path}>
      <AppRoutes />
    </StaticRouter>,
  );
}
