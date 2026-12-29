import { type ThemeColor } from '../constants/MainColorNames';
import { ACCENT_SCALE_STEPS } from './AccentScaleSteps';
import { ACCENT_TRANSPARENT_STEP_BY_COLOR_SCHEME } from './AccentTransparentStepByColorScheme';

export const getAccentCssVariables = ({
  accentColor,
  colorScheme,
}: {
  accentColor: ThemeColor;
  colorScheme: 'light' | 'dark';
}): Record<string, string> => {
  // Orange is the design's own accent and already lives in the base tokens: nothing to override.
  if (accentColor === 'orange') {
    return {};
  }

  return {
  ...Object.fromEntries(
    ACCENT_SCALE_STEPS.map(([accentKey, step]) => [
      `--t-accent-${accentKey}`,
      `var(--t-color-${accentColor}${step})`,
    ]),
  ),
  '--t-accent-transparent': `var(--t-color-transparent-${accentColor}${ACCENT_TRANSPARENT_STEP_BY_COLOR_SCHEME[colorScheme]})`,
};
};
