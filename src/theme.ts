import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// 색을 바꾸고 싶으면 이 파일만 고치면 됩니다. [밝은 구역, 짙은 녹색 구역]
export const blogTheme = defineTheme({
  name: 'odattwi',
  extends: neutralTheme,
  typography: {
    scale: {base: 16, ratio: 1.2},
    body: {family: 'IBM Plex Sans KR', fallbacks: '"Apple SD Gothic Neo", "Malgun Gothic", sans-serif'},
    heading: {family: 'Noto Serif KR', fallbacks: '"Nanum Myeongjo", "Batang", serif', weight: 'semibold'},
  },
  radius: {base: 2, multiplier: 1},
  tokens: {
    '--color-accent': ['#2f3b35', '#d2a24c'],
    '--color-on-accent': ['#ffffff', '#1f2823'],
    '--color-text-accent': ['#80591a', '#d9ae60'],
    '--color-text-primary': ['#232a26', '#f4ecdc'],
    '--color-text-secondary': ['#5d655f', '#c9c6b8'],
    '--color-background-body': ['#ffffff', '#2f3b35'],
    '--color-background-surface': ['#ffffff', '#2f3b35'],
    '--color-background-card': ['#ffffff', '#2f3b35'],
  },
  localTokens: {
    '--site-green': '#2f3b35',
    '--site-stone': '#eceae3',
    '--site-ochre': '#c8963f',
    '--site-max': '1160px',
    '--site-hero-title': 'clamp(2.1rem, 4.7vw, 3.1rem)',
    '--site-title': 'clamp(1.5rem, 3vw, 2rem)',
    '--site-gutter': 'max(5vw, 1.125rem)',
    '--site-band': 'clamp(2.75rem, 6.5vw, 5.5rem)',
    '--site-cover': 'clamp(1.35rem, 2.3vw, 1.7rem)',
  },
});
