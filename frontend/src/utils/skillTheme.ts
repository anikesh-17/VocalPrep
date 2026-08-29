export type SkillColor = 'sky' | 'violet' | 'rose' | 'amber';

export interface SkillTheme {
  /** Base background color for the icon container (e.g. `bg-sky-50`) */
  bg: string;
  /** Foreground color for the icon (e.g. `text-sky-600`) */
  text: string;
  /** Border color for cards / containers */
  border: string;
  /** Soft tinted hover background */
  hoverBg: string;
  /** Hover border color (slightly stronger) */
  hoverBorder: string;
  /** Gradient class for accent strokes (e.g. `from-sky-500 to-blue-500`) */
  gradient: string;
  /** Solid color for small fills (e.g. ring color on SVG) */
  solid: string;
  /** Ring color class */
  ring: string;
}

export const SKILL_THEMES: Record<SkillColor, SkillTheme> = {
  sky: {
    bg: 'bg-sky-50',
    text: 'text-sky-600',
    border: 'border-sky-200',
    hoverBg: 'hover:bg-sky-50/50',
    hoverBorder: 'hover:border-sky-300',
    gradient: 'from-sky-500 to-blue-500',
    solid: 'bg-sky-500',
    ring: 'ring-sky-200',
  },
  violet: {
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    border: 'border-violet-200',
    hoverBg: 'hover:bg-violet-50/50',
    hoverBorder: 'hover:border-violet-300',
    gradient: 'from-violet-500 to-purple-500',
    solid: 'bg-violet-500',
    ring: 'ring-violet-200',
  },
  rose: {
    bg: 'bg-rose-50',
    text: 'text-rose-600',
    border: 'border-rose-200',
    hoverBg: 'hover:bg-rose-50/50',
    hoverBorder: 'hover:border-rose-300',
    gradient: 'from-rose-500 to-pink-500',
    solid: 'bg-rose-500',
    ring: 'ring-rose-200',
  },
  amber: {
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    border: 'border-amber-200',
    hoverBg: 'hover:bg-amber-50/50',
    hoverBorder: 'hover:border-amber-300',
    gradient: 'from-amber-500 to-orange-500',
    solid: 'bg-amber-500',
    ring: 'ring-amber-200',
  },
};

export function getSkillTheme(color: SkillColor): SkillTheme {
  return SKILL_THEMES[color];
}
