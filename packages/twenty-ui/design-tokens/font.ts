import { COLOR_TOKENS } from './color';
import { GRAY_SCALE_TOKENS } from './grayScale';
import { token } from './token';
export const FONT_TOKENS = {
  color: {
    primary: GRAY_SCALE_TOKENS.gray12,
    secondary: GRAY_SCALE_TOKENS.gray11,
    // Text never goes lighter than gray9: lighter greys fail contrast on white
    tertiary: GRAY_SCALE_TOKENS.gray10,
    light: GRAY_SCALE_TOKENS.gray9,
    extraLight: GRAY_SCALE_TOKENS.gray8,
    inverted: GRAY_SCALE_TOKENS.gray1,
    onAccent: token('color(display-p3 1 1 1)'),
    danger: COLOR_TOKENS.red,
  },
  size: {
    xxs: token('12px'),
    xs: token('12px'),
    sm: token('13px'),
    md: token('14px'),
    lg: token('18px'),
    xl: token('24px'),
    xxl: token('28px'),
  },
  weight: {
    regular: token('400', { unit: 'number' }),
    medium: token('500', { unit: 'number' }),
    semiBold: token('600', { unit: 'number' }),
  },
  family: token('Geist, ui-sans-serif, system-ui, sans-serif'),
};
