'use client';

import { useEffect, useState } from 'react';
import { typewriterPhrases as PHRASES } from '@/data/profile';

// The animated line inside the home page's <h1>. The h1 itself lives in app/page.js, so it can carry
// the role ("Android Developer · SDE-2 · MoneyView") as real heading text alongside this line. Three things
// about it are deliberate:
//
// 1. `displayText` starts at the FIRST PHRASE, not ''. Starting empty meant the prerendered HTML
//    shipped an empty headline — nothing for a crawler that doesn't run JS, and nothing for the ~1s
//    before hydration.
// 2. It's aria-hidden, and the h1 carries a fixed aria-label instead. It used to carry
//    aria-live="polite" over text that changes every 45–75ms, which queued an announcement per
//    keystroke and left the main heading with no stable name.
// 3. The animation is JS, so the CSS prefers-reduced-motion block can't reach it — the effect has
//    to opt out itself, which leaves the first phrase on screen as a static headline.
export default function TypewriterText() {
  const [displayText, setDisplayText] = useState(PHRASES[0]);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const currentPhrase = PHRASES[phraseIndex];
    let timeout;

    if (!isDeleting && displayText === currentPhrase) {
      timeout = setTimeout(() => setIsDeleting(true), 2200);
    } else if (isDeleting && displayText === '') {
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
      }, 450);
    } else {
      const speed = isDeleting ? 45 : 75;
      timeout = setTimeout(() => {
        setDisplayText((prev) =>
          isDeleting
            ? currentPhrase.slice(0, prev.length - 1)
            : currentPhrase.slice(0, prev.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, phraseIndex]);

  return (
    <span className="typewriter-headline" aria-hidden="true">
      <span className="typewriter-text">{displayText}</span>
      <span className="typewriter-cursor" />
    </span>
  );
}
