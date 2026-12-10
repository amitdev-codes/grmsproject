import type { InputHTMLAttributes } from 'react';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { FieldWrapper } from './field-wrapper';

interface TextFieldProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'onChange' | 'value' | 'id' | 'type'
> {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    helperText?: string;
    required?: boolean;
    type?: 'text' | 'email' | 'tel' | 'url' | 'password' | 'date';
}

export function TextField({
    id,
    label,
    value,
    onChange,
    error,
    required,
    type = 'text',
    maxLength,
    helperText,
    ...inputProps
}: TextFieldProps) {
    const effectiveMaxLength = Math.min(maxLength ?? 150, 150);

    return (
        <FieldWrapper
            id={id}
            label={label}
            error={error}
            required={required}
            helperText={
                helperText ??
                (type === 'date' ? undefined : 'Maximum 150 characters.')
            }
        >
            {type === 'date' ? (
                <DatePicker
                    id={id}
                    value={value}
                    onChange={onChange}
                    min={
                        inputProps.min === undefined
                            ? undefined
                            : String(inputProps.min)
                    }
                    max={
                        inputProps.max === undefined
                            ? undefined
                            : String(inputProps.max)
                    }
                    disabled={inputProps.disabled}
                    required={required}
                    invalid={!!error}
                />
            ) : (
                <Input
                    id={id}
                    type={type}
                    required={required}
                    {...inputProps}
                    maxLength={effectiveMaxLength}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    aria-invalid={!!error}
                />
            )}
        </FieldWrapper>
    );
}
