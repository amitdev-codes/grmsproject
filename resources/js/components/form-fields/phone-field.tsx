import { Check, ChevronsUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { COUNTRIES, isoToFlagEmoji } from '@/lib/countries';
import type { Country } from '@/lib/countries';
import { cn } from '@/lib/utils';
import { FieldWrapper } from './field-wrapper';

interface PhoneFieldProps {
    id: string;
    label: string;
    /** Combined value, e.g. "+266 58123456". */
    value: string;
    onChange: (value: string) => void;
    error?: string;
    required?: boolean;
    /** ISO2 of the initially-selected country. Defaults to Lesotho ("LS"). */
    defaultCountry?: string;
    /** Keep the selected country fixed while showing its flag and dial code. */
    countryLocked?: boolean;
    /** Maximum national-number digits; capped to keep the full number E.164-sized. */
    maxDigits?: number;
    helperText?: string;
    placeholder?: string;
    disabled?: boolean;
}

function parseValue(value: string, fallback: Country) {
    const match = COUNTRIES.filter((c) => value.startsWith(c.dialCode)).sort(
        (a, b) => b.dialCode.length - a.dialCode.length,
    )[0];

    if (match) {
        return {
            country: match,
            number: value.slice(match.dialCode.length).trim(),
        };
    }

    return { country: fallback, number: value.trim() };
}

export function PhoneField({
    id,
    label,
    value,
    onChange,
    error,
    required,
    defaultCountry = 'LS',
    countryLocked = false,
    maxDigits = 10,
    helperText,
    placeholder = 'e.g. 5812 3456',
    disabled,
}: PhoneFieldProps) {
    const fallbackCountry =
        COUNTRIES.find((c) => c.iso2 === defaultCountry) ?? COUNTRIES[0];

    // Parsed once on mount so editing an existing record pre-selects the right country.
    const initial = useMemo(
        () => parseValue(value, fallbackCountry),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    const [country, setCountry] = useState<Country>(initial.country);
    const [number, setNumber] = useState(initial.number);
    const [open, setOpen] = useState(false);

    const emit = (nextCountry: Country, nextNumber: string) => {
        const digits = nextNumber.replace(/\D/g, '');
        onChange(digits ? `${nextCountry.dialCode} ${digits}` : '');
    };
    const digitLimit = Math.min(
        maxDigits,
        15 - country.dialCode.replace(/\D/g, '').length,
    );

    return (
        <FieldWrapper
            id={id}
            label={label}
            error={error}
            required={required}
            helperText={helperText}
        >
            <div className="flex gap-2">
                {countryLocked ? (
                    <div className="flex h-9 w-26 shrink-0 items-center gap-1.5 rounded-md border bg-muted/40 px-2">
                        <span>{isoToFlagEmoji(country.iso2)}</span>
                        <span className="text-sm">{country.dialCode}</span>
                    </div>
                ) : (
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            role="combobox"
                            aria-expanded={open}
                            disabled={disabled}
                            className="w-26 shrink-0 justify-between px-2"
                        >
                            <span className="flex items-center gap-1.5 truncate">
                                <span>{isoToFlagEmoji(country.iso2)}</span>
                                <span className="text-sm">
                                    {country.dialCode}
                                </span>
                            </span>
                            <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-60 p-0" align="start">
                            <Command>
                                <CommandInput placeholder="Search country…" />
                                <CommandList>
                                    <CommandEmpty>No country found.</CommandEmpty>
                                    <CommandGroup>
                                        {COUNTRIES.map((c) => (
                                            <CommandItem
                                                key={c.iso2}
                                                value={`${c.name} ${c.dialCode}`}
                                                onSelect={() => {
                                                    setCountry(c);
                                                    setOpen(false);
                                                    const nextNumber =
                                                        number.slice(
                                                            0,
                                                            Math.min(
                                                                maxDigits,
                                                                15 -
                                                                    c.dialCode.replace(
                                                                        /\D/g,
                                                                        '',
                                                                    ).length,
                                                            ),
                                                        );
                                                    setNumber(nextNumber);
                                                    emit(c, nextNumber);
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                        'mr-2 size-4',
                                                        country.iso2 === c.iso2
                                                            ? 'opacity-100'
                                                            : 'opacity-0',
                                                    )}
                                                />
                                                <span className="mr-2">
                                                    {isoToFlagEmoji(c.iso2)}
                                                </span>
                                                <span className="flex-1 truncate">
                                                    {c.name}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {c.dialCode}
                                                </span>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                )}

                <div className="flex-1">
                    <Input
                        id={id}
                        type="tel"
                        inputMode="numeric"
                        required={required}
                        value={number}
                        placeholder={placeholder}
                        disabled={disabled}
                        aria-invalid={!!error}
                        onChange={(e) => {
                            // Strip non-digits and cap the number as the user types.
                            const digitsOnly = e.target.value
                                .replace(/\D/g, '')
                                .slice(0, digitLimit);
                            setNumber(digitsOnly);
                            emit(country, digitsOnly);
                        }}
                    />
                    {!helperText && (
                        <p className="mt-1 text-xs text-muted-foreground">
                            {number.replace(/\D/g, '').length}/{digitLimit} digits
                        </p>
                    )}
                </div>
            </div>
        </FieldWrapper>
    );
}
