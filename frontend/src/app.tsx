/**
 * Application routes.
 */

// --- IMPORTS ---
import { Button } from './components/button/button.tsx';
import { Notice } from './components/notice/notice.tsx';
import { Scribble } from './components/scribble/scribble.tsx';
import { AboutPage } from './modules/about/about.page.tsx';
import { ChallengePage } from './modules/challenges/challenge.page.tsx';
import {
  ChallengesPage,
} from './modules/challenges/challenges.page.tsx';
import { HomePage } from './modules/home/home.page.tsx';
import { PrivacyPage } from './modules/privacy/privacy.page.tsx';
import { RoomPage } from './modules/room/room.page.tsx';
import { NOT_FOUND } from './shared/pages.ts';
import { usePageTitle } from './shared/use-page-title.ts';
import { lazy } from 'react';
import { Suspense } from 'react';
import { BrowserRouter } from 'react-router';
import { Route } from 'react-router';
import { Routes } from 'react-router';
import { useNavigate } from 'react-router';

// --- GLOBALS ---
// the creator brings the editor along: load it only when needed
const CreatorPage = lazy(async () => {
  const module = await import('./modules/creator/creator.page.tsx');
  return { default: module.CreatorPage };
});

// --- CODE ---
/**
 * Render the application.
 *
 * @returns {JSX.Element} The router with every page.
 */
export function App() {

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

/**
 * Render the page of the current url, under any router: the browser's, or
 * the build's when it writes each page's html.
 *
 * @returns {JSX.Element} Every page, by path.
 */
export function AppRoutes() {

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/game/:code" element={<RoomPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/challenges" element={<ChallengesPage />} />
      <Route path="/challenges/:id" element={<ChallengePage />} />
      <Route
        path="/create"
        element={(
          <Suspense fallback={<Scribble label="Sharpening the pencil..." />}>
            <CreatorPage />
          </Suspense>
        )}
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

/**
 * Render the page shown for unknown urls.
 *
 * @returns {JSX.Element} The not found notice.
 */
function NotFoundPage() {

  const navigate = useNavigate();

  usePageTitle(NOT_FOUND.title);

  return (
    <Notice
      title="Page not found"
      actions={<Button onClick={() => navigate('/')}>Back to home</Button>}
    >
      This path does not lead to any room.
    </Notice>
  );
}
