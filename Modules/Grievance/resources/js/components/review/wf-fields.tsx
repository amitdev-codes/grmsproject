// components/review/wf-fields.tsx
import { TextField } from '@/components/form-fields';
import { CheckboxField } from '@/components/form-fields/checkbox-field';
import { RadioField } from '@/components/form-fields/radio-field';
import { SelectField } from '@/components/form-fields/select-field';
import { TextareaField } from '@/components/form-fields/textarea-field';
import { useTranslation } from '@/hooks/use-translation';
import type { ComponentProps } from 'react';
import { useWorkflowForm } from '../../context/workflow-form-context';

type Bound<T extends React.ElementType> = Omit<
    ComponentProps<T>,
    'id' | 'name' | 'value' | 'onChange' | 'error'
> & {
    name: string;
};

function useBinding(name: string) {
    const { wd, setWd, form } = useWorkflowForm();

    return {
        value: wd[name] ?? '',
        onChange: (v: string) => setWd(name, v),
        error: form.errors[`workflow_data.${name}` as keyof typeof form.errors],
    };
}

export function WfText({ name, ...props }: Bound<typeof TextField>) {
    return <TextField id={name} {...useBinding(name)} {...props} />;
}

export function WfTextarea({ name, ...props }: Bound<typeof TextareaField>) {
    return <TextareaField id={name} {...useBinding(name)} {...props} />;
}

export function WfSelect({ name, ...props }: Bound<typeof SelectField>) {
    const { t } = useTranslation();

    return (
        <SelectField
            id={name}
            placeholder={t('Select')}
            {...useBinding(name)}
            {...props}
        />
    );
}

export function WfRadio({ name, ...props }: Bound<typeof RadioField>) {
    return <RadioField name={name} {...useBinding(name)} {...props} />;
}

export function WfCheckbox({ name, ...props }: Bound<typeof CheckboxField>) {
    const { value, onChange } = useBinding(name);

    return <CheckboxField value={value} onChange={onChange} {...props} />;
}
