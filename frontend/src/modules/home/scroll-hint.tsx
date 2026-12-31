/**
 * A pencilled arrow at the bottom of the screen, saying there is more
 * below: the questions sit under the fold.
 */

// --- IMPORTS ---
import styles from './scroll-hint.module.css';
import { AnimatePresence } from 'motion/react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { useState } from 'react';

// --- GLOBALS ---
// scrolled this far, the hint has done its job
const SCROLLED_PX = 40;

// after the home's own entrance, so it does not compete with it
const SHOW_AFTER_MS = 1600;

// --- CODE ---
/**
 * Props of the scroll hint.
 */
export interface ScrollHintProps {
  // the id of what is below, scrolled to on click
  target: string;
  label: string;
}

/**
 * Render the hint while the page has more below and was not scrolled yet.
 *
 * @param {ScrollHintProps} props What is below and what to call it.
 *
 * @returns {JSX.Element} The hint, or nothing.
 */
export function ScrollHint({ target, label }: ScrollHintProps) {

  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {

    /**
     * Note that the page was scrolled, or is too short to scroll.
     *
     * @returns {void}
     */
    function check(): void {

      const room = document.documentElement.scrollHeight - window.innerHeight;

      setScrolled(window.scrollY > SCROLLED_PX || room <= SCROLLED_PX);
    }

    const timer = window.setTimeout(() => {
      check();
      setReady(true);
    }, SHOW_AFTER_MS);

    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  /**
   * Bring what is below into view.
   *
   * @returns {void}
   */
  function scrollDown(): void {

    document.getElementById(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  return (
    <AnimatePresence>
      {ready && !scrolled && (
        <motion.button
          type="button"
          className={styles.hint}
          onClick={scrollDown}
          initial={{ opacity: 0, y: 30, x: '-50%', rotate: -6 }}
          animate={{ opacity: 1, y: 0, x: '-50%', rotate: -2 }}
          exit={{ opacity: 0, y: 30, x: '-50%', rotate: 4 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          {label}
          <motion.svg
            className={styles.arrow}
            viewBox="0 0 32 40"
            aria-hidden="true"
            animate={{ y: [0, 4, 0] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* a wobbly shaft, then the head, drawn like a pencil would */}
            <motion.path
              d="M16 3 C14 12, 18 20, 15.5 33"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            />
            <motion.path
              d="M7 25 C10 28, 13 31, 15.5 34 C18 30, 21 27, 25 24"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, delay: 0.65 }}
            />
          </motion.svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
