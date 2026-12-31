/**
 * Challenge creator: write a challenge step by step, then send it.
 */

// --- IMPORTS ---
import { Annotate } from '../../components/annotate/annotate.tsx';
import { Button } from '../../components/button/button.tsx';
import {
  ConfirmDialog,
} from '../../components/confirm-dialog/confirm-dialog.tsx';
import { Logo } from '../../components/logo/logo.tsx';
import { Scribble } from '../../components/scribble/scribble.tsx';
import { pageTitle } from '../../shared/pages.ts';
import { usePageTitle } from '../../shared/use-page-title.ts';
import { useLanguages } from '../language/language.api.ts';
import { CreatorStepper } from './creator-stepper.tsx';
import styles from './creator.module.css';
import type { ChallengeDraft } from './creator.types.ts';
import { CREATOR_STEPS } from './creator.utils.ts';
import { stepProblems } from './creator.utils.ts';
import { StepCases } from './step-cases.tsx';
import { StepIdea } from './step-idea.tsx';
import { StepSend } from './step-send.tsx';
import { StepSolution } from './step-solution.tsx';
import { StepStatement } from './step-statement.tsx';
import { useChallengeDraft } from './use-challenge-draft.ts';
import { AnimatePresence } from 'motion/react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

// --- GLOBALS ---
// how far a step slides in from, by the way it was reached
const SLIDE = 60;

const TITLE = 'Create a challenge';

// every letter of the title, dropping in one after the other, a bit askew
const TITLE_LETTERS = [...TITLE].map((letter, index) => ({
  letter: letter === ' ' ? '\u00a0' : letter,
  delay: 0.1 + index * 0.03,
  tilt: index % 2 === 0 ? -3 : 3,
}));

// --- CODE ---
/**
 * Render the creator.
 *
 * @returns {JSX.Element} The creator page.
 */
export function CreatorPage() {

  usePageTitle(pageTitle('/create'));

  const languages = useLanguages();
  const { draft, restored, update: save, reset } = useChallengeDraft(
    languages,
  );

  const [current, setCurrent] = useState(0);
  const [reached, setReached] = useState(restored ? CREATOR_STEPS.length : 0);
  const [direction, setDirection] = useState(1);
  const [problems, setProblems] = useState<string[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const navigate = useNavigate();

  const step = CREATOR_STEPS[current] ?? 'idea';

  // the starting code of the draft's language: kept as is, nothing was
  // written yet
  const template = languages?.find((language) => {
    return language.id === draft.language;
  })?.template ?? '';

  /**
   * Change the draft; what was missing is checked again on the next step.
   *
   * @param {(draft: ChallengeDraft) => ChallengeDraft} change The change.
   *
   * @returns {void}
   */
  function update(change: (draft: ChallengeDraft) => ChallengeDraft): void {
    setProblems([]);
    save(change);
  }

  /**
   * Go to a step, checking every step before it first.
   *
   * @param {number} index The step to go to.
   *
   * @returns {boolean} False when a step before it is not done.
   */
  function goTo(index: number): boolean {

    // the first step with something missing stops the way forward
    for (let before = 0; before < index; before++) {
      const found = stepProblems(
        draft,
        CREATOR_STEPS[before] ?? 'idea',
        template,
      );

      if (found.length > 0) {
        setDirection(before < current ? -1 : 1);
        setCurrent(before);
        setProblems(found);
        return false;
      }
    }

    setProblems([]);
    setDirection(index < current ? -1 : 1);
    setCurrent(index);
    setReached((previous) => Math.max(previous, index));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return true;
  }

  /**
   * Check the last step too, before leaving for GitHub.
   *
   * @returns {boolean} True when everything is done.
   */
  function checkAll(): boolean {

    if (!goTo(CREATOR_STEPS.length - 1)) {
      return false;
    }

    const found = stepProblems(draft, 'send');

    setProblems(found);

    return found.length === 0;
  }

  /**
   * Render the step being shown.
   *
   * @returns {JSX.Element} The step.
   */
  function renderStep() {

    switch (step) {
      case 'idea':
        return <StepIdea draft={draft} update={update} />;

      case 'statement':
        return <StepStatement draft={draft} update={update} />;

      case 'solution':
        return languages
          ? (
            <StepSolution
              draft={draft}
              update={update}
              languages={languages}
            />
          )
          : <Scribble label="Loading the languages..." />;

      case 'cases':
        return <StepCases draft={draft} update={update} />;

      case 'send':
        return (
          <StepSend
            draft={draft}
            update={update}
            languageName={languages?.find((language) => {
              return language.id === draft.language;
            })?.name ?? draft.language}
            onSend={checkAll}
          />
        );
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.home}
          aria-label="Back to home"
          onClick={() => {
            if (hasWork(draft)) {
              setConfirmLeave(true);
            } else {
              navigate('/');
            }
          }}
        >
          <Logo size="sm" />
        </button>
        <button
          type="button"
          className={styles.reset}
          onClick={() => setConfirmReset(true)}
        >
          Start over
        </button>
      </header>

      <main className={styles.main}>
        <div className={styles.intro}>
          <h1 className={styles.title} aria-label={TITLE}>
            <Annotate
              type="underline"
              color="var(--gem)"
              strokeWidth={4}
              padding={2}
              delay={1100}
            >
              {TITLE_LETTERS.map(({ letter, delay, tilt }, index) => (
                <motion.span
                  key={index}
                  className={styles.letter}
                  aria-hidden="true"
                  initial={{ y: -90, rotate: tilt * 4, opacity: 0 }}
                  animate={{ y: 0, rotate: tilt, opacity: 1 }}
                  transition={{
                    delay,
                    type: 'spring',
                    stiffness: 520,
                    damping: 14,
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </Annotate>
          </h1>
          <motion.p
            className={styles.subtitle}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
          >
            {restored
              ? 'Welcome back! Your draft is right where you left it.'
              : 'Five steps, and your problem can be in the next match.'}
          </motion.p>
        </div>

        <CreatorStepper
          current={current}
          reached={reached}
          complete={CREATOR_STEPS.map(
            (item) => stepProblems(draft, item, template).length === 0,
          )}
          onPick={(index) => void goTo(index)}
        />

        <motion.div
          className={styles.stage}
          initial={{ opacity: 0, y: 40, rotate: -1 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{
            delay: 0.85,
            type: 'spring',
            stiffness: 220,
            damping: 22,
          }}
        >
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ opacity: 0, x: direction * SLIDE }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -SLIDE }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {problems.length > 0 && (
            <motion.ul
              className={styles.problems}
              role="alert"
              initial={{ opacity: 0, y: 10, rotate: 2 }}
              animate={{ opacity: 1, y: 0, rotate: -1 }}
              exit={{ opacity: 0, y: 10 }}
            >
              {problems.map((problem) => <li key={problem}>{problem}</li>)}
            </motion.ul>
          )}
        </AnimatePresence>

        <motion.nav
          className={styles.nav}
          aria-label="Step navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          {current > 0
            ? (
              <Button variant="secondary" onClick={() => goTo(current - 1)}>
                ← Back
              </Button>
            )
            : <span />}
          {current < CREATOR_STEPS.length - 1 && (
            <Button onClick={() => goTo(current + 1)}>Next →</Button>
          )}
        </motion.nav>
      </main>

      <ConfirmDialog
        open={confirmReset}
        title="Start over?"
        confirmLabel="Throw it away"
        onConfirm={() => {
          reset();
          setConfirmReset(false);
          setProblems([]);
          setCurrent(0);
          setReached(0);
        }}
        onCancel={() => setConfirmReset(false)}
      >
        This draft is gone for good, and you start from a blank page.
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmLeave}
        title="Leave the creator?"
        confirmLabel="Leave"
        cancelLabel="Keep writing"
        onConfirm={() => navigate('/')}
        onCancel={() => setConfirmLeave(false)}
      >
        Your challenge is not sent yet. The draft stays in this browser, so
        you can come back and finish it later.
      </ConfirmDialog>
    </div>
  );
}

/**
 * Tell whether anything was written yet, so leaving needs a word first.
 *
 * @param {ChallengeDraft} draft The draft.
 *
 * @returns {boolean} True when there is something to lose track of.
 */
function hasWork(draft: ChallengeDraft): boolean {

  return draft.title.trim() !== ''
    || draft.description.trim() !== ''
    || [...draft.examples, ...draft.tests].some((item) => {
      return item.input.trim() !== '';
    });
}
