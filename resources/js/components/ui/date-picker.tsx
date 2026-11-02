import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DatePickerProps {
    id: string;
    value: string;
    onChange: (value: string) => void;
    min?: string;
    max?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
}

const parseDate = (value: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
return null;
}

    const date = new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3]),
    );

    return date.getFullYear() === Number(match[1]) &&
        date.getMonth() === Number(match[2]) - 1 &&
        date.getDate() === Number(match[3])
        ? date
        : null;
};

const formatDate = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function DatePicker({
    id,
    value,
    onChange,
    min,
    max,
    disabled,
    required,
    invalid,
}: DatePickerProps) {
    const selectedDate = parseDate(value);
    const [open, setOpen] = useState(false);
    const [visibleMonth, setVisibleMonth] = useState(() => {
        const initialDate = selectedDate ?? new Date();

        return new Date(initialDate.getFullYear(), initialDate.getMonth(), 1);
    });
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekdayNames = Array.from({ length: 7 }, (_, index) =>
        new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(
            new Date(2024, 0, 7 + index),
        ),
    );
    const monthLabel = new Intl.DateTimeFormat(undefined, {
        month: 'long',
        year: 'numeric',
    }).format(visibleMonth);
    const selectedLabel = selectedDate
        ? new Intl.DateTimeFormat(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          }).format(selectedDate)
        : 'Select a date';

    const changeMonth = (offset: number) =>
        setVisibleMonth(new Date(year, month + offset, 1));

    return (
        <Popover
            open={open}
            onOpenChange={(nextOpen) => {
                if (nextOpen && selectedDate) {
                    setVisibleMonth(
                        new Date(
                            selectedDate.getFullYear(),
                            selectedDate.getMonth(),
                            1,
                        ),
                    );
                }

                setOpen(nextOpen);
            }}
        >
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    aria-invalid={invalid}
                    aria-required={required}
                    aria-label={selectedDate ? selectedLabel : 'Select a date'}
                    className={cn(
                        'w-full justify-start px-3 text-left font-normal',
                        !selectedDate && 'text-muted-foreground',
                        invalid && 'border-destructive ring-destructive/20',
                    )}
                >
                    <CalendarDays aria-hidden="true" />
                    <span>{selectedLabel}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3" align="start">
                <div className="flex items-center justify-between gap-2 pb-3">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Previous month"
                        onClick={() => changeMonth(-1)}
                    >
                        <ChevronLeft aria-hidden="true" />
                    </Button>
                    <div
                        className="min-w-36 text-center text-sm font-medium"
                        aria-live="polite"
                    >
                        {monthLabel}
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Next month"
                        onClick={() => changeMonth(1)}
                    >
                        <ChevronRight aria-hidden="true" />
                    </Button>
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {weekdayNames.map((weekday, index) => (
                        <div
                            key={`${weekday}-${index}`}
                            className="grid size-8 place-items-center text-xs font-medium text-muted-foreground"
                        >
                            {weekday}
                        </div>
                    ))}
                    {Array.from({ length: 42 }, (_, index) => {
                        const day = index - firstWeekday + 1;

                        if (day < 1 || day > daysInMonth) {
                            return <div key={`empty-${index}`} />;
                        }

                        const date = new Date(year, month, day);
                        const dateValue = formatDate(date);
                        const isSelected = dateValue === value;
                        const isToday = dateValue === formatDate(new Date());
                        const isOutOfRange =
                            (min !== undefined && dateValue < min) ||
                            (max !== undefined && dateValue > max);

                        return (
                            <Button
                                key={dateValue}
                                type="button"
                                variant={isSelected ? 'default' : 'ghost'}
                                size="icon-sm"
                                disabled={isOutOfRange}
                                aria-pressed={isSelected}
                                aria-label={new Intl.DateTimeFormat(undefined, {
                                    dateStyle: 'full',
                                }).format(date)}
                                className={cn(
                                    'size-8 p-0 font-normal',
                                    isToday && !isSelected && 'border border-primary',
                                )}
                                onClick={() => {
                                    onChange(dateValue);
                                    setOpen(false);
                                }}
                            >
                                {day}
                            </Button>
                        );
                    })}
                </div>
            </PopoverContent>
        </Popover>
    );
}
