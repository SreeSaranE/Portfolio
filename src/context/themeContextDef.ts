import { createContext } from 'react';
import type { ColorTheme } from './themeData';

export interface ThemeContextType {
  currentTheme: ColorTheme;
  nextTheme: ColorTheme;
  cycleTheme: () => void;
  setThemeById: (id: string) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
