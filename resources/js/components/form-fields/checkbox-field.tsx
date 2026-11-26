// import type { Option } from '@modules/Grievance/types/grievance';
type Option = { value: string; label: string };
export function CheckboxField({
    legend,
    options,
    value,
    onChange,
}: {
    legend: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
}) {
    const selected = value.split(',').filter(Boolean);

    return (
        <fieldset className="space-y-2 sm:col-span-2">
            <legend className="text-sm font-medium">{legend}</legend>
            {options.map((option) => (
                <label
                    key={option.value}
                    className="flex items-center gap-2 text-sm"
                >
                    <input
                        type="checkbox"
                        checked={selected.includes(option.value)}
                        onChange={(event) => {
                            const next = new Set(selected);

                            if (event.target.checked) {
                                next.add(option.value);
                            } else {
                                next.delete(option.value);
                            }

                            onChange([...next].join(','));
                        }}
                    />
                    {option.label}
                </label>
            ))}
        </fieldset>
    );
}
