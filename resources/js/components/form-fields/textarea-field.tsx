import type { TextareaHTMLAttributes } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { FieldWrapper } from './field-wrapper';

interface TextareaFieldProps extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'onChange' | 'value' | 'id'
> {
    id: string;
    label?: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    helperText?: string;
    required?: boolean;
    /** Full width row inside a 2-col grid. Defaults to true. */
    fullWidth?: boolean;
}

export function TextareaField({
    id,
    label,
    value,
    onChange,
    error,
    required,
    fullWidth = true,
    rows = 4,
    maxLength,
    helperText,
    ...textareaProps
}: TextareaFieldProps) {
    const effectiveMaxLength = Math.min(maxLength ?? 500, 500);

    return (
        <FieldWrapper
            id={id}
            label={label}
            error={error}
            required={required}
            helperText={helperText ?? 'Maximum 500 characters.'}
            className={
                fullWidth
                    ? 'flex flex-col gap-1.5 sm:col-span-2'
                    : 'flex flex-col gap-1.5'
            }
        >
            <Textarea
                id={id}
                rows={rows}
                required={required}
                {...textareaProps}
                maxLength={effectiveMaxLength}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={!!error}
            />
        </FieldWrapper>
    );
}
