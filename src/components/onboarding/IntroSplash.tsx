import { useState, useEffect, useCallback, useRef } from 'react';
import VaporSmokeText from '../common/VaporSmokeText';
import './IntroSplash.css';

interface IntroSplashProps {
  onReveal: () => void;
  onComplete: () => void;
}

export function IntroSplash({ onReveal, onComplete }: IntroSplashProps) {
  const [phase, setPhase] = useState<'enter' | 'in' | 'dissolve' | 'fade'>('enter');
  const completedRef = useRef(false);

  const skip = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onReveal();
    onComplete();
  }, [onReveal, onComplete]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      const raf = requestAnimationFrame(() => setPhase('in'));
      const fadeTimer = window.setTimeout(() => {
        setPhase('fade');
        onReveal();
      }, 550);
      const doneTimer = window.setTimeout(() => {
        if (completedRef.current) return;
        completedRef.current = true;
        onComplete();
      }, 800);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(fadeTimer);
        clearTimeout(doneTimer);
      };
    }

    const raf = requestAnimationFrame(() => setPhase('in'));
    const dissolveTimer = window.setTimeout(() => setPhase('dissolve'), 1500);
    const fadeTimer = window.setTimeout(() => {
      setPhase('fade');
      onReveal();
    }, 1950);
    const doneTimer = window.setTimeout(() => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    }, 2450);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(dissolveTimer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onReveal, onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        skip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [skip]);

  return (
    <div
      className={`intro-splash ${phase === 'fade' ? 'is-fading' : ''}`}
      onClick={skip}
      role="status"
      aria-live="polite"
    >
      <VaporSmokeText
        text="SreesaranE"
        trigger={phase === 'in'}
        className="intro-vapor-text"
      />
    </div>
  );
}

export default IntroSplash;
