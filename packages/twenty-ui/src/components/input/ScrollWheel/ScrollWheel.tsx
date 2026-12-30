import { clsx } from 'clsx';
import { useEffect, useRef, type KeyboardEvent } from 'react';

import styles from './ScrollWheel.module.scss';

export type ScrollWheelProps = {
  label: string;
  items: readonly string[];
  index: number;
  onIndexChange: (index: number) => void;
  onConfirm?: (index: number) => void;
  grow?: boolean;
  align?: 'start' | 'center';
  disabled?: boolean;
  className?: string;
};

const SETTLE_DELAY_MS = 110;
const QUIET_AFTER_PLACING_MS = 150;
const PLACING_RETRY_MS = 60;
const PLACING_MAX_RETRIES = 25;

// One column of a picker: the row in the middle band is the choice. Scroll, drag, click a row or use the arrow keys.
export const ScrollWheel = ({
  label,
  items,
  index,
  onIndexChange,
  onConfirm,
  grow = false,
  align = 'center',
  disabled = false,
  className,
}: ScrollWheelProps) => {
  const wheelRef = useRef<HTMLDivElement>(null);
  const settleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const placedAtRef = useRef(0);
  const lastIndex = items.length - 1;

  // Measured from the element, so page zoom and font size never put the rows out of step
  const getRowHeight = () => {
    const wheel = wheelRef.current;

    if (wheel === null || lastIndex < 1) {
      return 0;
    }

    return (wheel.scrollHeight - wheel.clientHeight) / lastIndex;
  };

  useEffect(() => {
    let retries = 0;
    let retryTimeout: ReturnType<typeof setTimeout> | null = null;

    const place = () => {
      const wheel = wheelRef.current;
      const rowHeight = getRowHeight();

      if (wheel === null || rowHeight === 0) {
        if (lastIndex >= 1 && retries < PLACING_MAX_RETRIES) {
          retries += 1;
          retryTimeout = setTimeout(place, PLACING_RETRY_MS);
        }
        return;
      }

      if (Math.round(wheel.scrollTop / rowHeight) !== index) {
        placedAtRef.current = Date.now();
        wheel.scrollTop = index * rowHeight;
      }
    };

    place();

    return () => {
      if (retryTimeout !== null) {
        clearTimeout(retryTimeout);
      }
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [index, items.length]);

  useEffect(
    () => () => {
      if (settleTimeoutRef.current !== null) {
        clearTimeout(settleTimeoutRef.current);
      }
    },
    [],
  );

  const clampIndex = (nextIndex: number) =>
    Math.max(0, Math.min(lastIndex, nextIndex));

  const handleScroll = () => {
    if (disabled || Date.now() - placedAtRef.current < QUIET_AFTER_PLACING_MS) {
      return;
    }

    if (settleTimeoutRef.current !== null) {
      clearTimeout(settleTimeoutRef.current);
    }

    settleTimeoutRef.current = setTimeout(() => {
      const wheel = wheelRef.current;
      const rowHeight = getRowHeight();

      if (wheel === null || rowHeight === 0) {
        return;
      }

      const nextIndex = clampIndex(Math.round(wheel.scrollTop / rowHeight));

      if (nextIndex !== index) {
        onIndexChange(nextIndex);
      }
    }, SETTLE_DELAY_MS);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }

    const steps: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      PageDown: index + 5,
      PageUp: index - 5,
      Home: 0,
      End: lastIndex,
    };

    if (event.key === 'Enter' && onConfirm !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      onConfirm(index);
      return;
    }

    const step = steps[event.key];

    if (step === undefined) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const nextIndex = clampIndex(step);

    if (nextIndex !== index) {
      onIndexChange(nextIndex);
    }
  };

  return (
    <div
      ref={wheelRef}
      role="listbox"
      aria-label={label}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      className={clsx(styles.wheel, className)}
      data-grow={grow || undefined}
      data-align={align}
      onScroll={handleScroll}
      onKeyDown={handleKeyDown}
    >
      {items.map((item, itemIndex) => (
        <div
          // oxlint-disable-next-line react/no-array-index-key
          key={itemIndex}
          role="option"
          aria-selected={itemIndex === index}
          className={styles.row}
          onClick={() => {
            if (disabled) {
              return;
            }

            if (itemIndex === index) {
              onConfirm?.(itemIndex);
              return;
            }

            onIndexChange(itemIndex);
          }}
        >
          {item}
        </div>
      ))}
    </div>
  );
};
