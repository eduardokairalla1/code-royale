/**
 * About: who made the game, how it started and how to reach him.
 */

// --- IMPORTS ---
import photo from '../../assets/eduardo.jpg';
import { Logo } from '../../components/logo/logo.tsx';
import { Paper } from '../../components/paper/paper.tsx';
import { SketchFrame } from '../../components/sketch-frame/sketch-frame.tsx';
import { SITE_URL } from '../../shared/pages.ts';
import { pageTitle } from '../../shared/pages.ts';
import { usePageTitle } from '../../shared/use-page-title.ts';
import styles from './about.module.css';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Link } from 'react-router';

// --- GLOBALS ---
const REPO_URL = 'https://github.com/eduardokairalla1/code-royale';

const CONTACTS = [
  { label: 'Email', href: 'mailto:eduardokairalla123@gmail.com' },
  { label: 'GitHub', href: 'https://github.com/eduardokairalla1' },
  { label: 'Site', href: 'https://eduardokairalla.com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/eduardo-kairalla1' },
];

// other projects, as name and one line
// name, what it is and its code
const PROJECTS = [
  [
    'Lectern',
    'ready-made infrastructure, with metrics and monitoring, to run your '
      + 'own AI in minutes',
    'https://github.com/eduardokairalla1/lectern',
  ],
  [
    'Ecoa',
    'a peer-to-peer network of signed reviews, with its own protocol, '
      + 'built by a team of four that I led',
    'https://github.com/eduardokairalla1/ecoa',
  ],
  [
    'Netline',
    'an IRC server in Go, still in the works',
    'https://github.com/eduardokairalla1/netline',
  ],
];

// --- CODE ---
/**
 * Who made the game, as schema.org data: lets search engines and AI
 * assistants tie the game, this page and the profiles to one person.
 *
 * @returns {string} The Person json.
 */
function personSchema(): string {

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Eduardo Kairalla',
    url: `${SITE_URL}/about`,
    image: `${SITE_URL}${photo}`,
    jobTitle: 'Software Engineer',
    nationality: 'Brazilian',
    knowsAbout: ['Go', 'Python', 'DevOps', 'Networks', 'Open source'],
    sameAs: CONTACTS
      .map((contact) => contact.href)
      .filter((href) => !href.startsWith('mailto:')),
  });
}

/**
 * Render the about page.
 *
 * @returns {JSX.Element} The page.
 */
export function AboutPage() {

  usePageTitle(pageTitle('/about'));

  // reached from a footer: start at the top, not where the link was
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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
        <h1 className={styles.title}>Who made this</h1>

        <Paper>
          <div className={styles.hello}>
            <motion.figure
              className={styles.photo}
              initial={{ rotate: -8, scale: 0.9 }}
              animate={{ rotate: -3, scale: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 12 }}
            >
              <img
                src={photo}
                width={440}
                height={587}
                alt="Eduardo smiling, with the Golden Gate Bridge behind him"
              />
              <figcaption>me and the Golden Gate</figcaption>
            </motion.figure>

            <div className={styles.intro}>
              <h2>Hi, I&apos;m Eduardo!</h2>
              <p>
                I&apos;m a software engineer from Brazil, studying Software
                Engineering at PUC-Campinas, and the one behind Code
                Royale. I love Go and Python, and I&apos;m into DevOps,
                networks, software development and open source. Linux has
                been my home since around 2018.
              </p>
            </div>
          </div>
        </Paper>

        <Paper>
          <div className={styles.sections}>
            <section>
              <h2>How it started</h2>
              <p>
                I was 13 when I got picked for A Hora do Código (The Hour
                of Code), a free course for beginners at USP in Ribeirão
                Preto, with games and block programming. That was all it
                took. At 14 I opened my first company, and spent my teens
                freelancing: web apps in PHP, JavaScript and Python, 2D
                games in C# with Unity, and some poking around the Linux
                kernel.
              </p>
              <p>
                Today I study Software Engineering at PUC-Campinas, to
                graduate in 2028, and work as a software engineer.
              </p>
            </section>

            <section>
              <h2>Why Code Royale exists</h2>
              <p>
                My friends and I wanted a quick way to race each other at
                code. No accounts, no setup: open a room, share the code,
                play, have fun and close the tab. Nothing out there was
                that simple, so I built it.
              </p>
              <p>
                Then people started using it to practice: data structures,
                algorithms, plain programming basics. With AI writing more
                and more of our code, we code by hand less and less, and a
                friendly race turns out to be a great reason to keep in
                shape.
              </p>
              <p>
                So what started as a game between friends is growing into
                something bigger: a community project, 100% open source
                and free.
              </p>
            </section>

            <section>
              <h2>Free, for real</h2>
              <p>
                No ads, no accounts, no paid plan, and I earn nothing from
                it. If you like it, the best ways to help are to play it
                with friends or in class,{' '}
                <Link to="/create">send a challenge</Link> of your own, and
                report bugs or contribute on{' '}
                <a href={REPO_URL} target="_blank" rel="noreferrer">
                  GitHub
                </a>
                .
              </p>
            </section>

            <section>
              <h2>Other things I build</h2>
              <ul className={styles.projects}>
                {PROJECTS.map(([name, about, code]) => (
                  <li key={name}>
                    <a href={code} target="_blank" rel="noreferrer">
                      <strong>{name}</strong>
                      <span className={styles.repo}>on GitHub ↗</span>
                    </a>
                    <span>{about}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </Paper>

        <Paper fill="var(--crown)" shadow={5}>
          <div className={styles.contact}>
            <h2>Say hi</h2>
            <p>
              Feedback, ideas, a bug, or just how your last match went: I
              read everything.
            </p>
            <ul className={styles.links}>
              {CONTACTS.map((contact) => (
                <li key={contact.label}>
                  <a
                    href={contact.href}
                    target={contact.href.startsWith('mailto:')
                      ? undefined
                      : '_blank'}
                    rel="noreferrer"
                  >
                    <SketchFrame fill="var(--paper-light)" shadow={3} />
                    <span>{contact.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Paper>
      </motion.main>

      <script
        type="application/ld+json"
        // the data is ours, not the visitor's: nothing to inject
        dangerouslySetInnerHTML={{ __html: personSchema() }}
      />
    </div>
  );
}
