/**
 * Privacy: what the game keeps about players, for how long, and why.
 */

// --- IMPORTS ---
import { Button } from '../../components/button/button.tsx';
import {
  ConfirmDialog,
} from '../../components/confirm-dialog/confirm-dialog.tsx';
import { Logo } from '../../components/logo/logo.tsx';
import { Paper } from '../../components/paper/paper.tsx';
import { pageTitle } from '../../shared/pages.ts';
import { clearAllStored } from '../../shared/storage.ts';
import { usePageTitle } from '../../shared/use-page-title.ts';
import { storedVisitorId } from '../../shared/visitor.ts';
import styles from './privacy.module.css';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

// --- GLOBALS ---
const UPDATED = 'December 28, 2026';

const CONTACT = 'eduardokairalla123@gmail.com';

const REPO_URL = 'https://github.com/eduardokairalla1/code-royale';

// what the browser keeps, and why
const BROWSER_ITEMS = [
  ['Your name', 'to fill it in next time'],
  ['Your seat in a room', 'to get you back in after a reload'],
  ['Your favorite language', 'to open the editor in it'],
  ['The code in your editor', 'so a reload never loses it'],
  ['Your notebook', 'this round\'s only, so a reload never loses it'],
  ['A challenge you are writing', 'so you can finish it later'],
  ['A random visitor id', 'to count people across rooms, see below'],
];

// --- CODE ---
/**
 * Render the privacy page.
 *
 * @returns {JSX.Element} The page.
 */
export function PrivacyPage() {

  usePageTitle(pageTitle('/privacy'));

  const [visitor, setVisitor] = useState(storedVisitorId);
  const [confirmForget, setConfirmForget] = useState(false);
  const [forgotten, setForgotten] = useState(false);

  // reached from a footer: start at the top, not where the link was
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /**
   * Wipe everything the site keeps in this browser.
   *
   * @returns {void}
   */
  function forget(): void {

    clearAllStored();
    setVisitor(null);
    setForgotten(true);
    setConfirmForget(false);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.home} aria-label="Back to home">
          <Logo size="sm" />
        </Link>
      </header>

      <motion.main
        className={styles.main}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      >
        <div className={styles.intro}>
          <h1 className={styles.title}>Privacy</h1>
          <p className={styles.updated}>Last updated on {UPDATED}</p>
        </div>

        <Paper fill="var(--crown)" shadow={5}>
          <p className={styles.summary}>
            No accounts, no cookies, no ads and no trackers. We keep only what
            the game needs to run and a few anonymous numbers to make it
            better. Nothing is sold or shared.
          </p>
        </Paper>

        <Paper>
          <div className={styles.sections}>
            <section>
              <h2>In your browser</h2>
              <p>
                The game keeps a few things in your browser&apos;s storage,
                not in cookies, so you pick up where you left off:
              </p>
              <ul className={styles.table}>
                {BROWSER_ITEMS.map(([what, why]) => (
                  <li key={what}>
                    <strong>{what}</strong>
                    <span>{why}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2>During a match</h2>
              <p>
                The server holds your name, the code you write and how you
                did, to run the round. Everyone in the room sees your name,
                and once the round is over, the code you submitted: reading
                each other&apos;s code is part of the game. Your code runs in
                a sandbox. All of it is deleted when the room closes, or
                at the latest 24 hours after anything last happened in it.
              </p>
            </section>

            <section>
              <h2>Anonymous metrics</h2>
              <p>
                To see how the game is played, we keep what happened in each
                match, under random ids: when rooms open and close, how many
                played, which challenge, which language, how many tests
                passed, how long the code was and how autocomplete behaved.
                Never your name, never your code.
              </p>
              <p>
                The random visitor id lets us count people across rooms. It
                is not tied to a name, an account or a device: it is just a
                number this browser made up.
              </p>
              <p>These metrics are kept for 12 months, then deleted.</p>
            </section>

            <section>
              <h2>Page visits</h2>
              <p>
                Each page opened is counted: when, which page, the city and
                country our network provider places the visit in, and what
                sent you here, as a kind of site: a search engine, an AI
                assistant, social media, another site, or none. Never that
                site&apos;s address, your IP address or your browser. For
                bots, the name they give themselves. These counts are kept
                for 12 months, then deleted.
              </p>
            </section>

            <section>
              <h2>Server logs</h2>
              <p>
                The game server logs each request, without your IP address,
                to find bugs. The web server that sends you these pages logs
                your IP address and browser, which helps fight abuse;
                those logs are rotated away after a short while. Our hosting
                provider also sees your IP address, as it must to deliver the
                site.
              </p>
            </section>

            <section>
              <h2>Challenges you send</h2>
              <p>
                A challenge made in the creator becomes a pull request on
                GitHub, public like the rest of the project: your GitHub
                username, the statement, the tests and your solution. That
                part is covered by GitHub&apos;s own privacy policy.
              </p>
            </section>

            <section>
              <h2>Third parties</h2>
              <p>
                None. Fonts, the editor and everything else are served by
                this site; no outside service learns that you visited.
              </p>
            </section>

            <section>
              <h2>Your rights</h2>
              <p>
                You can ask what we keep about you, or for it to be deleted,
                as the LGPD and the GDPR allow. Since we do not know who you
                are, send us your visitor id: we find and delete what is tied
                to it. Write to{' '}
                <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
              </p>

              <div className={styles.visitor}>
                <span>Your visitor id</span>
                <code>{visitor ?? 'none yet: this browser has no id'}</code>
              </div>

              <p>
                Or start fresh: forgetting this browser wipes everything the
                game keeps in it, and the next room gets a new visitor id,
                unlinked from the old one.
              </p>

              <div className={styles.actions}>
                <Button
                  variant="secondary"
                  onClick={() => setConfirmForget(true)}
                >
                  Forget this browser
                </Button>
                {forgotten && (
                  <motion.p
                    className={styles.done}
                    role="status"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    Done: this browser starts fresh.
                  </motion.p>
                )}
              </div>
            </section>

            <section>
              <h2>Changes</h2>
              <p>
                When this page changes, the date at the top does too. The
                whole project is open source: you can check all of this in
                the <a href={REPO_URL}>code on GitHub</a>.
              </p>
            </section>
          </div>
        </Paper>
      </motion.main>

      <ConfirmDialog
        open={confirmForget}
        title="Forget this browser?"
        confirmLabel="Forget it"
        onConfirm={forget}
        onCancel={() => setConfirmForget(false)}
      >
        Your name, your seats in open rooms, your code drafts and any
        challenge you are writing are wiped, and you get a new visitor id.
      </ConfirmDialog>
    </div>
  );
}
