import { useState, useEffect, type ReactNode } from 'react';
import { THEMES } from './themeData';
import { ThemeContext } from './themeContextDef';

const STORAGE_KEY = 'portfolio-bg-theme';

function getInitialThemeIndex(): number {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    // Find index from session if already set by pre-paint script
    if (saved) {
      const found = THEMES.findIndex((t) => t.id === saved);
      if (found !== -1) return found;
    }
    // Otherwise pick a random theme excluding any previously stored
    const candidates = THEMES.map((_, i) => i).filter(
      (i) => !saved || THEMES[i].id !== saved
    );
    const pool = candidates.length > 0 ? candidates : THEMES.map((_, i) => i);
    const chosenIndex = pool[Math.floor(Math.random() * pool.length)];
    sessionStorage.setItem(STORAGE_KEY, THEMES[chosenIndex].id);
    return chosenIndex;
  } catch {
    return Math.floor(Math.random() * THEMES.length);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeIndex, setThemeIndex] = useState<number>(getInitialThemeIndex);

  const currentTheme = THEMES[themeIndex];
  const nextThemeIndex = (themeIndex + 1) % THEMES.length;
  const nextTheme = THEMES[nextThemeIndex];

  // Apply CSS variables whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-color', currentTheme.bg);
    root.style.setProperty('--title-color', currentTheme.titleColor);
    root.style.setProperty('--title-secondary', currentTheme.titleSecondary);
    root.style.setProperty('--body-color', currentTheme.bodyColor);
    root.style.setProperty('--text-muted', currentTheme.textMuted);
    root.style.setProperty('--border-color', currentTheme.borderColor);
    root.style.setProperty('--border-light', currentTheme.borderLight);
    root.style.setProperty('--tag-bg', currentTheme.tagBg);
    root.style.setProperty('--tag-border', currentTheme.tagBorder);
    root.style.setProperty('--tag-color', currentTheme.tagColor);

    // Update meta theme-color tag
    const metaTag = document.querySelector('meta[name="theme-color"]');
    if (metaTag) {
      metaTag.setAttribute('content', currentTheme.bg);
    }

    try {
      sessionStorage.setItem(STORAGE_KEY, currentTheme.id);
    } catch {
      // ignore
    }
  }, [currentTheme]);

  const cycleTheme = () => {
    setThemeIndex((prev) => (prev + 1) % THEMES.length);
  };

  const setThemeById = (id: string) => {
    const idx = THEMES.findIndex((t) => t.id === id);
    if (idx !== -1) {
      setThemeIndex(idx);
    }
  };

  return (
    <ThemeContext.Provider value={{ currentTheme, nextTheme, cycleTheme, setThemeById }}>
      {children}
    </ThemeContext.Provider>
  );
}
