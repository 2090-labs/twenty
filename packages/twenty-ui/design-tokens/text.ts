import { token } from './token';

export const TEXT_TOKENS = {
  lineHeight: {
    lg: token('1.45', { unit: 'number' }),
    md: token('1.25', { unit: 'number' }),
  },
  iconSizeMedium: token('16', { unit: 'number' }),
  iconSizeSmall: token('14', { unit: 'number' }),
  iconStrikeLight: token('1.6', { unit: 'number' }),
  iconStrikeMedium: token('2', { unit: 'number' }),
  iconStrikeBold: token('2.5', { unit: 'number' }),
};
