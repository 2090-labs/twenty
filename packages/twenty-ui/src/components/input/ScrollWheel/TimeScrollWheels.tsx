import { ScrollWheel } from './ScrollWheel';
import { ScrollWheelGroup } from './ScrollWheelGroup';

export type TimeScrollWheelsProps = {
  hour: number;
  minute: number;
  onTimeChange: (time: { hour: number; minute: number }) => void;
  label: string;
  hourLabel: string;
  minuteLabel: string;
  periodLabel: string;
  is24Hour?: boolean;
  disabled?: boolean;
  className?: string;
};

const padTwo = (value: number) => String(value).padStart(2, '0');
const MINUTES = Array.from({ length: 60 }, (_, minute) => padTwo(minute));
const HOURS_24 = Array.from({ length: 24 }, (_, hour) => padTwo(hour));
const HOURS_12 = Array.from({ length: 12 }, (_, hour) => String(hour + 1));
const PERIODS = ['AM', 'PM'];

// Hour, minute and (on a 12-hour clock) AM or PM, each on its own wheel
export const TimeScrollWheels = ({
  hour,
  minute,
  onTimeChange,
  label,
  hourLabel,
  minuteLabel,
  periodLabel,
  is24Hour = false,
  disabled = false,
  className,
}: TimeScrollWheelsProps) => {
  const isAfternoon = hour >= 12;

  return (
    <ScrollWheelGroup label={label} className={className}>
      {is24Hour ? (
        <ScrollWheel
          grow
          label={hourLabel}
          items={HOURS_24}
          index={hour}
          disabled={disabled}
          onIndexChange={(index) => onTimeChange({ hour: index, minute })}
        />
      ) : (
        <ScrollWheel
          grow
          label={hourLabel}
          items={HOURS_12}
          index={(hour + 11) % 12}
          disabled={disabled}
          onIndexChange={(index) =>
            onTimeChange({
              hour: ((index + 1) % 12) + (isAfternoon ? 12 : 0),
              minute,
            })
          }
        />
      )}
      <ScrollWheel
        grow
        label={minuteLabel}
        items={MINUTES}
        index={minute}
        disabled={disabled}
        onIndexChange={(index) => onTimeChange({ hour, minute: index })}
      />
      {!is24Hour && (
        <ScrollWheel
          grow
          label={periodLabel}
          items={PERIODS}
          index={isAfternoon ? 1 : 0}
          disabled={disabled}
          onIndexChange={(index) =>
            onTimeChange({ hour: (hour % 12) + (index === 1 ? 12 : 0), minute })
          }
        />
      )}
    </ScrollWheelGroup>
  );
};
