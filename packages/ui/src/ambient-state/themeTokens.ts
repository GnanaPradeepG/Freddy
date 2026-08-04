import type { AmbientTheme, AnimationIntensity } from './types.js';

export interface AmbientThemeTokens {
  background: string;
  foreground: string;
  primary: string;
  glowBreath: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  atmosphereGradient: string;
  driftGlow: string;
  canvasBackground: string;
}

/** Per-period atmosphere tokens — interpolated via CSS transitions. */
export const AMBIENT_THEME_TOKENS: Record<AmbientTheme, AmbientThemeTokens> = {
  morning: {
    background: '38 22% 8%',
    foreground: '40 12% 94%',
    primary: '32 45% 68%',
    glowBreath: 'rgba(255, 200, 140, 0.12)',
    textPrimary: 'rgba(252, 246, 238, 0.94)',
    textSecondary: 'rgba(252, 246, 238, 0.52)',
    textTertiary: 'rgba(252, 246, 238, 0.30)',
    atmosphereGradient:
      'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(255, 180, 120, 0.14) 0%, transparent 58%), radial-gradient(ellipse 60% 40% at 70% 80%, rgba(120, 90, 60, 0.10) 0%, transparent 55%)',
    driftGlow: 'rgba(255, 190, 130, 0.10)',
    canvasBackground: 'hsl(38 22% 7%)',
  },
  afternoon: {
    background: '230 18% 6%',
    foreground: '40 10% 94%',
    primary: '200 28% 62%',
    glowBreath: 'rgba(160, 188, 210, 0.08)',
    textPrimary: 'rgba(248, 246, 242, 0.92)',
    textSecondary: 'rgba(248, 246, 242, 0.48)',
    textTertiary: 'rgba(248, 246, 242, 0.28)',
    atmosphereGradient:
      'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(88, 112, 138, 0.16) 0%, transparent 58%), radial-gradient(ellipse 60% 40% at 70% 80%, rgba(60, 72, 90, 0.12) 0%, transparent 55%)',
    driftGlow: 'rgba(120, 148, 172, 0.08)',
    canvasBackground: 'hsl(230 18% 5%)',
  },
  evening: {
    background: '250 16% 7%',
    foreground: '40 8% 90%',
    primary: '220 24% 58%',
    glowBreath: 'rgba(140, 160, 200, 0.09)',
    textPrimary: 'rgba(240, 238, 248, 0.90)',
    textSecondary: 'rgba(240, 238, 248, 0.46)',
    textTertiary: 'rgba(240, 238, 248, 0.26)',
    atmosphereGradient:
      'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(100, 90, 160, 0.14) 0%, transparent 58%), radial-gradient(ellipse 60% 40% at 30% 85%, rgba(70, 60, 100, 0.11) 0%, transparent 55%)',
    driftGlow: 'rgba(130, 120, 180, 0.09)',
    canvasBackground: 'hsl(250 16% 6%)',
  },
  night: {
    background: '235 20% 4%',
    foreground: '40 6% 82%',
    primary: '210 18% 48%',
    glowBreath: 'rgba(100, 120, 150, 0.05)',
    textPrimary: 'rgba(220, 224, 232, 0.78)',
    textSecondary: 'rgba(220, 224, 232, 0.38)',
    textTertiary: 'rgba(220, 224, 232, 0.22)',
    atmosphereGradient:
      'radial-gradient(ellipse 80% 55% at 50% 18%, rgba(60, 70, 100, 0.08) 0%, transparent 58%), radial-gradient(ellipse 60% 40% at 70% 80%, rgba(40, 45, 60, 0.06) 0%, transparent 55%)',
    driftGlow: 'rgba(80, 95, 120, 0.05)',
    canvasBackground: 'hsl(235 20% 3%)',
  },
};

const INTENSITY_MULTIPLIERS: Record<AnimationIntensity, number> = {
  minimal: 0.5,
  subtle: 0.75,
  normal: 1,
  elevated: 1.25,
};

const INTENSITY_BREATHE_SECONDS: Record<AnimationIntensity, number> = {
  minimal: 12,
  subtle: 10,
  normal: 8,
  elevated: 6,
};

/** Convert theme + intensity into CSS custom properties. */
export function ambientThemeToCssVars(
  theme: AmbientTheme,
  animationIntensity: AnimationIntensity,
): Record<string, string> {
  const tokens = AMBIENT_THEME_TOKENS[theme];
  const multiplier = INTENSITY_MULTIPLIERS[animationIntensity];
  const breatheDuration = INTENSITY_BREATHE_SECONDS[animationIntensity];

  return {
    '--background': tokens.background,
    '--foreground': tokens.foreground,
    '--primary': tokens.primary,
    '--glow-breath': tokens.glowBreath,
    '--text-primary': tokens.textPrimary,
    '--text-secondary': tokens.textSecondary,
    '--text-tertiary': tokens.textTertiary,
    '--ambient-atmosphere-gradient': tokens.atmosphereGradient,
    '--ambient-drift-glow': tokens.driftGlow,
    '--ambient-canvas-bg': tokens.canvasBackground,
    '--ambient-intensity-multiplier': String(multiplier),
    '--ambient-breathe-duration': `${breatheDuration}s`,
  };
}
