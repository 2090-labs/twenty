import { clsx } from 'clsx';
import { type ReactNode } from 'react';

import styles from './ScrollWheel.module.scss';

export type ScrollWheelGroupProps = {
  label: string;
  isEmpty?: boolean;
  className?: string;
  children: ReactNode;
};

// The frame around a set of wheels, with the band that marks the chosen row
export const ScrollWheelGroup = ({
  label,
  isEmpty = false,
  className,
  children,
}: ScrollWheelGroupProps) => (
  <div
    role="group"
    aria-label={label}
    className={clsx(styles.group, className)}
    data-empty={isEmpty || undefined}
  >
    {children}
  </div>
);
