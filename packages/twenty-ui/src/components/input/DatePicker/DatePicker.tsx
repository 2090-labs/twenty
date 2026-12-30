import { useDirection } from '@base-ui/react/direction-provider';
import { useRender } from '@base-ui/react/use-render';
import { clsx } from 'clsx';

import { isDefined } from '@ui/utilities/utils/isDefined';

import { ScrollWheel } from '../ScrollWheel/ScrollWheel';
import { ScrollWheelGroup } from '../ScrollWheel/ScrollWheelGroup';

import styles from './DatePicker.module.scss';
import { DatePickerHeader } from './internal/DatePickerHeader';
import { formatDatePickerLocalDate } from './internal/formatDatePickerLocalDate';
import { validateDatePickerHighlightedRangeOrThrow } from './internal/validateDatePickerHighlightedRangeOrThrow';
import { type DatePickerProps } from './types/DatePickerProps';

const MIN_YEAR = 1;
const MAX_YEAR = 9999;
const WHEEL_FIRST_YEAR = 1900;
const WHEEL_LAST_YEAR = 2100;

const padTwo = (value: number) => String(value).padStart(2, '0');
const padYear = (year: number) => String(year).padStart(4, '0');
const isLeapYear = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
const getDaysInMonth = (year: number, month: number) =>
  month === 2
    ? isLeapYear(year)
      ? 29
      : 28
    : [4, 6, 9, 11].includes(month)
      ? 30
      : 31;
const toDateString = (year: number, month: number, day: number) =>
  `${padYear(year)}-${padTwo(month)}-${padTwo(day)}`;
// A local date for any year: new Date(y, m, d) reads years under 100 as 19xx
const toLocalDate = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  return date;
};

// A date chosen on scroll wheels (day, month, year). With a highlighted range it shows a month grid instead,
// because a range cannot be read off a wheel.
export const DatePicker = ({
  value,
  onValueChange,
  onValueSelect,
  viewedMonth,
  onViewedMonthChange,
  highlightedRange,
  readOnly = false,
  isGridHidden = false,
  weekStart,
  locale,
  weekdayLabels,
  previousMonthLabel,
  nextMonthLabel,
  monthLabel,
  yearLabel,
  portalContainer,
  onNavigationOpenChange,
  isDateUnavailable,
  disabled = false,
  isKeyboardNavigationDisabled = false,
  renderHeader,
  loadingFallback: _loadingFallback,
  dir,
  render,
  ref,
  className,
  ...props
}: DatePickerProps) => {
  const providedDirection = useDirection();
  const direction = dir === 'rtl' || dir === 'ltr' ? dir : providedDirection;

  if (isDefined(highlightedRange)) {
    validateDatePickerHighlightedRangeOrThrow(highlightedRange);
  }

  const viewedYear = Number(viewedMonth.slice(0, 4));
  const viewedMonthNumber = Number(viewedMonth.slice(5, 7));
  const daysInViewedMonth = getDaysInMonth(viewedYear, viewedMonthNumber);
  const todayString = formatDatePickerLocalDate(new Date());
  const isLocked = readOnly || disabled;
  const isValueInViewedMonth =
    isDefined(value) && value.slice(0, 7) === viewedMonth;
  const wheelDay = Math.min(
    isDefined(value)
      ? Number(value.slice(8, 10))
      : Number(todayString.slice(8, 10)),
    daysInViewedMonth,
  );

  const changeValue = (year: number, month: number, day: number) => {
    const nextDate = toDateString(
      year,
      month,
      Math.min(day, getDaysInMonth(year, month)),
    );

    if (isLocked || isDateUnavailable?.(nextDate) === true) {
      return null;
    }

    if (nextDate !== value) {
      onValueChange(nextDate);
    }

    return nextDate;
  };

  // Moving to another month keeps the chosen day when there is one, so the wheels and the value never disagree
  const viewMonth = (year: number, month: number) => {
    if (year < MIN_YEAR || year > MAX_YEAR) {
      return;
    }

    const nextMonth = `${padYear(year)}-${padTwo(month)}`;

    if (nextMonth !== viewedMonth) {
      onViewedMonthChange(nextMonth);
    }

    if (!isDefined(highlightedRange) && isDefined(value)) {
      changeValue(year, month, Number(value.slice(8, 10)));
    }
  };

  const navigationProps = {
    viewedMonth,
    onPreviousMonth: () =>
      viewedMonthNumber === 1
        ? viewMonth(viewedYear - 1, 12)
        : viewMonth(viewedYear, viewedMonthNumber - 1),
    onNextMonth: () =>
      viewedMonthNumber === 12
        ? viewMonth(viewedYear + 1, 1)
        : viewMonth(viewedYear, viewedMonthNumber + 1),
    onMonthChange: (month: number) => viewMonth(viewedYear, month),
    onYearChange: (year: number) => viewMonth(year, viewedMonthNumber),
    isPreviousMonthDisabled:
      disabled || (viewedYear === MIN_YEAR && viewedMonthNumber === 1),
    isNextMonthDisabled:
      disabled || (viewedYear === MAX_YEAR && viewedMonthNumber === 12),
  };

  const renderWheels = () => {
    const monthNames = Array.from({ length: 12 }, (_, monthIndex) =>
      new Intl.DateTimeFormat(locale, { month: 'long' }).format(
        toLocalDate(2001, monthIndex + 1, 1),
      ),
    );
    const firstYear = Math.min(viewedYear, WHEEL_FIRST_YEAR);
    const lastYear = Math.max(viewedYear, WHEEL_LAST_YEAR);
    const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) =>
      String(firstYear + i),
    );
    const dayLabel = new Intl.DisplayNames(locale, { type: 'dateTimeField' }).of(
      'day',
    );
    const move = (year: number, month: number, day: number) => {
      const nextMonth = `${padYear(year)}-${padTwo(month)}`;

      if (nextMonth !== viewedMonth) {
        onViewedMonthChange(nextMonth);
      }

      return changeValue(year, month, day);
    };
    const confirm = () => {
      if (isLocked) {
        return;
      }

      const chosenDate =
        isValueInViewedMonth && isDefined(value)
          ? value
          : changeValue(viewedYear, viewedMonthNumber, wheelDay);

      if (isDefined(chosenDate)) {
        onValueSelect?.(chosenDate);
      }
    };

    return (
      <ScrollWheelGroup
        label={props['aria-label'] ?? monthLabel}
        isEmpty={!isDefined(value)}
        className={styles.wheels}
      >
        <ScrollWheel
          label={dayLabel ?? 'Day'}
          items={Array.from({ length: daysInViewedMonth }, (_, i) =>
            String(i + 1),
          )}
          index={wheelDay - 1}
          disabled={isLocked || isKeyboardNavigationDisabled}
          onIndexChange={(index) =>
            move(viewedYear, viewedMonthNumber, index + 1)
          }
          onConfirm={confirm}
        />
        <ScrollWheel
          grow
          align="start"
          label={monthLabel}
          items={monthNames}
          index={viewedMonthNumber - 1}
          disabled={disabled}
          onIndexChange={(index) => move(viewedYear, index + 1, wheelDay)}
          onConfirm={confirm}
        />
        <ScrollWheel
          label={yearLabel}
          items={years}
          index={viewedYear - firstYear}
          disabled={disabled}
          onIndexChange={(index) =>
            move(firstYear + index, viewedMonthNumber, wheelDay)
          }
          onConfirm={confirm}
        />
      </ScrollWheelGroup>
    );
  };

  const renderGrid = () => {
    const firstWeekday = toLocalDate(viewedYear, viewedMonthNumber, 1).getDay();
    const leadingBlanks = (firstWeekday - weekStart + 7) % 7;
    const weekdays = Array.from({ length: 7 }, (_, i) => (weekStart + i) % 7);
    const weekdayFormatter = new Intl.DateTimeFormat(locale, {
      weekday: 'short',
    });
    const longDateFormatter = new Intl.DateTimeFormat(locale, {
      dateStyle: 'full',
    });

    return (
      <div className={styles.grid} data-readonly={readOnly || undefined}>
        {weekdays.map((weekday) => (
          <span key={`weekday-${weekday}`} className={styles.weekday}>
            {isDefined(weekdayLabels)
              ? weekdayLabels[weekday]
              : // 2001-01-07 was a Sunday
                weekdayFormatter.format(toLocalDate(2001, 1, 7 + weekday))}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: daysInViewedMonth }, (_, i) => {
          const day = i + 1;
          const date = toDateString(viewedYear, viewedMonthNumber, day);
          const isInRange =
            isDefined(highlightedRange) &&
            date >= highlightedRange.start &&
            date <= highlightedRange.end;
          const isUnavailable = isDateUnavailable?.(date) === true;

          return (
            <button
              key={date}
              type="button"
              className={styles.day}
              aria-label={longDateFormatter.format(
                toLocalDate(viewedYear, viewedMonthNumber, day),
              )}
              aria-pressed={isInRange || date === value}
              data-in-range={isInRange || undefined}
              data-range-start={
                (isInRange && date === highlightedRange?.start) || undefined
              }
              data-range-end={
                (isInRange && date === highlightedRange?.end) || undefined
              }
              data-today={date === todayString || undefined}
              disabled={isLocked || isUnavailable}
              tabIndex={isKeyboardNavigationDisabled ? -1 : 0}
              onClick={() => {
                const chosenDate = changeValue(
                  viewedYear,
                  viewedMonthNumber,
                  day,
                );

                if (isDefined(chosenDate)) {
                  onValueSelect?.(chosenDate);
                }
              }}
            >
              {day}
            </button>
          );
        })}
      </div>
    );
  };

  return useRender({
    render,
    ref,
    props: {
      role: 'group',
      ...props,
      dir: direction,
      className: clsx(styles.calendar, className),
      'data-readonly': readOnly || undefined,
      'data-hide-grid': isGridHidden || undefined,
      children: (
        <>
          {isDefined(renderHeader) ? (
            <>{renderHeader(navigationProps)}</>
          ) : (
            <DatePickerHeader
              // oxlint-disable-next-line react/jsx-props-no-spreading
              {...navigationProps}
              locale={locale}
              previousMonthLabel={previousMonthLabel}
              nextMonthLabel={nextMonthLabel}
              monthLabel={monthLabel}
              yearLabel={yearLabel}
              portalContainer={portalContainer}
              onNavigationOpenChange={onNavigationOpenChange}
              disabled={disabled}
            />
          )}
          {!isGridHidden &&
            (isDefined(highlightedRange) ? renderGrid() : renderWheels())}
        </>
      ),
    },
  });
};
