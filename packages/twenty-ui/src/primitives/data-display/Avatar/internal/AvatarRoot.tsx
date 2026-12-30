import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';
import { isFunction } from '@sniptt/guards';
import { type CSSProperties } from 'react';

import { useTheme } from '@ui/theme';
import { mergeClassNames } from '@ui/utilities/internal/mergeClassNames';
import { stringToThemeColorP3String } from '@ui/utilities';
import { getAvatarInitial } from '@ui/utilities/utils/getAvatarInitial';

import styles from '../Avatar.module.scss';
import { type AvatarRootProps } from '../types/AvatarRootProps';

import { doNotTranslate } from '@ui/utilities/internal/doNotTranslate';

export const AvatarRoot = ({
  name,
  colorSeed = name,
  size = 'md',
  shape = 'square',
  variant = 'soft',
  color,
  backgroundColor,
  borderColor,
  pulsing = false,
  ring = false,
  className,
  style,
  ...props
}: AvatarRootProps) => {
  const theme = useTheme();
  const initial = getAvatarInitial(name);
  const meshSpin =
    [...(colorSeed ?? '')].reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    360;
  const meshBackground = doNotTranslate(
    `conic-gradient(from ${meshSpin}deg, #f6a56d, #f3a3be, #e6c5f2, #fbdcc6, #f6a56d)`,
  );
  const fallbackColor = initial
    ? (color ?? (variant === 'outline'
        ? stringToThemeColorP3String({
            string: colorSeed ?? '',
            variant: 12,
            theme,
          })
        : '#0c0c0d'))
    : (color ?? theme.font.color.tertiary);
  const fallbackBackground = initial
    ? (backgroundColor ??
      (variant === 'outline'
        ? stringToThemeColorP3String({
            string: colorSeed ?? '',
            variant: 5,
            theme,
          })
        : meshBackground))
    : (backgroundColor ?? theme.background.transparent.light);
  const fallbackBorder =
    borderColor ??
    (initial
      ? stringToThemeColorP3String({
          string: colorSeed ?? '',
          variant: 6,
          theme,
        })
      : undefined);

  return (
    <AvatarPrimitive.Root
      {...props}
      data-size={size}
      data-shape={shape}
      data-pulsing={pulsing || undefined}
      data-ring={ring || undefined}
      className={mergeClassNames(styles.root, className)}
      style={(state) =>
        ({
          '--tw-avatar-color': fallbackColor,
          '--tw-avatar-background':
            state.imageLoadingStatus === 'loaded' ? 'none' : fallbackBackground,
          '--tw-avatar-border':
            variant === 'outline' &&
            state.imageLoadingStatus !== 'loaded' &&
            fallbackBorder
              ? doNotTranslate(`1px solid ${fallbackBorder}`)
              : 'none',
          ...(isFunction(style) ? style(state) : style),
        }) as CSSProperties
      }
    />
  );
};
