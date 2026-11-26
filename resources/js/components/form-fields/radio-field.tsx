// import type { Option } from '@/types/common';

type Option = { value: string; label: string };
interface RadioFieldProps {
    legend: string;
    name: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    error?: string;
    required?: boolean;
    /** Full width row inside a 2-col grid. Defaults to true. */
    fullWidth?: boolean;
    wide?: boolean;
}

export function RadioField({
    legend,
    name,
    options,
    value,
    onChange,
    error,
    required,
    fullWidth = true,
    wide=true,
}: RadioFieldProps) {
    return (
        <fieldset className={`space-y-2 ${fullWidth ? 'sm:col-span-2' : ''}`}>
            <legend className="text-sm font-medium">
                {legend}
                {required && <span className="ml-1 text-destructive">*</span>}
            </legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
                {options.map((option) => (
                    <label
                        key={option.value}
                        className="inline-flex items-center gap-2 text-sm"
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={() => onChange(option.value)}
                        />
                        {option.label}
                    </label>
                ))}
            </div>
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </fieldset>
    );
}
