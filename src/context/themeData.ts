export interface ColorTheme {
  id: string;
  name: string;
  bg: string;
  titleColor: string;
  titleSecondary: string;
  bodyColor: string;
  textMuted: string;
  borderColor: string;
  borderLight: string;
  tagBg: string;
  tagBorder: string;
  tagColor: string;
  cardBg: string;
  isDarkText: boolean;
}

export const THEMES: ColorTheme[] = [
  {
    id: 'grey',
    name: 'Soft Grey',
    bg: '#E8E9E8',
    titleColor: '#0d0d0f',
    titleSecondary: '#71717a',
    bodyColor: '#4b4b53',
    textMuted: '#848490',
    borderColor: '#d8d8e0',
    borderLight: '#e4e4ea',
    tagBg: '#ffffff',
    tagBorder: '#d8d8e0',
    tagColor: '#3f3f46',
    cardBg: '#ffffff',
    isDarkText: true,
  },
  {
    id: 'vermillion',
    name: 'Vibrant Vermillion',
    bg: '#F93D0C',
    titleColor: '#ffffff',
    titleSecondary: 'rgba(255, 255, 255, 0.86)',
    bodyColor: '#ffffff',
    textMuted: 'rgba(255, 255, 255, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.28)',
    borderLight: 'rgba(255, 255, 255, 0.16)',
    tagBg: 'rgba(255, 255, 255, 0.18)',
    tagBorder: 'rgba(255, 255, 255, 0.32)',
    tagColor: '#ffffff',
    cardBg: '#ffffff',
    isDarkText: false,
  },
  {
    id: 'yellow',
    name: 'Solar Yellow',
    bg: '#FFD402',
    titleColor: '#0d0d0f',
    titleSecondary: '#3f3f46',
    bodyColor: '#18181b',
    textMuted: '#52525b',
    borderColor: 'rgba(0, 0, 0, 0.16)',
    borderLight: 'rgba(0, 0, 0, 0.08)',
    tagBg: 'rgba(0, 0, 0, 0.07)',
    tagBorder: 'rgba(0, 0, 0, 0.14)',
    tagColor: '#0d0d0f',
    cardBg: '#ffffff',
    isDarkText: true,
  },
  {
    id: 'indigo',
    name: 'Electric Violet',
    bg: '#420FE7',
    titleColor: '#ffffff',
    titleSecondary: '#ccf381',
    bodyColor: '#f4f4f5',
    textMuted: 'rgba(255, 255, 255, 0.65)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderLight: 'rgba(255, 255, 255, 0.12)',
    tagBg: 'rgba(255, 255, 255, 0.12)',
    tagBorder: 'rgba(255, 255, 255, 0.22)',
    tagColor: '#ffffff',
    cardBg: '#ffffff',
    isDarkText: false,
  },
  {
    id: 'lime',
    name: 'Electric Lime',
    bg: '#CCF381',
    titleColor: '#0d0d0f',
    titleSecondary: '#420fe7',
    bodyColor: '#18181b',
    textMuted: '#44403c',
    borderColor: 'rgba(0, 0, 0, 0.16)',
    borderLight: 'rgba(0, 0, 0, 0.08)',
    tagBg: 'rgba(0, 0, 0, 0.07)',
    tagBorder: 'rgba(0, 0, 0, 0.14)',
    tagColor: '#0d0d0f',
    cardBg: '#ffffff',
    isDarkText: true,
  },
];
