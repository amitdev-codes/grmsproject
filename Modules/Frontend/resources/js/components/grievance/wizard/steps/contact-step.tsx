import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { EyeOff, Mail, Phone } from 'lucide-react';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import type {
    StepProps,
    SubmitFields,
} from '@modules/Frontend/types/grievance-form';
import { RequiredMark } from './required-mark';

const TITLES = ['Mr', 'Mrs', 'Ms', 'Miss', 'Other'];

function TextField({
    id,
    label,
    form,
    setField,
    name,
    required = false,
}: StepProps & {
    id: string;
    label: string;
    name: keyof SubmitFields;
    required?: boolean;
}) {
    return (
        <div>
            <Label htmlFor={id} className="mb-2 block text-sm">
                {label}{required && <RequiredMark />}
            </Label>
            <Input
                id={id}
                value={form[name] as string}
                onChange={(e) => setField(name, e.target.value as never)}
            />
        </div>
    );
}

export function ContactStep({ form, setField }: StepProps) {
    const gp = useGrievanceText();
    const subtle = { color: 'var(--text-secondary)' };
    const methods: [string, string][] = [
        ['mobile', gp.mobile],
        ['phone', gp.phone],
        ['letter', gp.letter],
        ['email', gp.email],
    ];

    return (
        <div className="space-y-6">
            <div>
                <Label className="mb-3 block text-sm font-semibold">
                    {gp.contactQuestion}
                </Label>
                <RadioGroup
                    value={form.is_anonymous ? 'anonymous' : 'contact'}
                    onValueChange={(v) =>
                        setField('is_anonymous', v === 'anonymous')
                    }
                    className="space-y-2.5"
                >
                    <label
                        className="flex cursor-pointer items-start gap-3 rounded-md border p-3.5"
                        style={{
                            borderColor: !form.is_anonymous
                                ? 'var(--accent)'
                                : 'var(--border)',
                        }}
                    >
                        <RadioGroupItem value="contact" className="mt-0.5" />
                        <div>
                            <p className="text-sm font-semibold">
                                {gp.shareContact}
                            </p>
                            <p className="text-xs" style={subtle}>
                                {gp.followUpContact}
                            </p>
                        </div>
                    </label>
                    <label
                        className="flex cursor-pointer items-start gap-3 rounded-md border p-3.5"
                        style={{
                            borderColor: form.is_anonymous
                                ? 'var(--accent)'
                                : 'var(--border)',
                        }}
                    >
                        <RadioGroupItem value="anonymous" className="mt-0.5" />
                        <div className="flex items-start gap-2">
                            <EyeOff
                                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                style={subtle}
                            />
                            <div>
                                <p className="text-sm font-semibold">
                                    {gp.anonymous}
                                </p>
                                <p className="text-xs" style={subtle}>
                                    {gp.noFollowUp}
                                </p>
                            </div>
                        </div>
                    </label>
                </RadioGroup>
            </div>

            {!form.is_anonymous && (
                <div className="space-y-5">
                    <div
                        className="space-y-4 rounded-md border p-4"
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <p className="text-sm font-semibold">
                            {gp.personalDetails}<RequiredMark />
                        </p>
                        <div>
                            <Label
                                htmlFor="complainantTitle"
                                className="mb-2 block text-sm"
                            >
                                {gp.titleLabel}<RequiredMark />
                            </Label>
                            <Select
                                value={form.complainant_title}
                                onValueChange={(v) =>
                                    setField('complainant_title', v)
                                }
                            >
                                <SelectTrigger
                                    id="complainantTitle"
                                    className="w-full"
                                    aria-required="true"
                                >
                                    <SelectValue placeholder={gp.titleLabel} />
                                </SelectTrigger>
                                <SelectContent>
                                    {TITLES.map((title) => (
                                        <SelectItem key={title} value={title}>
                                            {title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <TextField
                                form={form}
                                setField={setField}
                                id="complainantFirstName"
                                label={gp.firstName}
                                name="complainant_first_name"
                                required
                            />
                            <TextField
                                form={form}
                                setField={setField}
                                id="complainantSurname"
                                label={gp.surname}
                                name="complainant_surname"
                            />
                        </div>
                        <TextField
                            form={form}
                            setField={setField}
                            id="complainantAddress"
                            label={gp.address}
                            name="complainant_address"
                            required
                        />
                        <TextField
                            form={form}
                            setField={setField}
                            id="complainantPostcode"
                            label={gp.postcode}
                            name="complainant_postcode"
                        />
                    </div>

                    <div
                        className="space-y-4 rounded-md border p-4"
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <p className="text-sm font-semibold">
                            {gp.contactDetails}<RequiredMark />
                        </p>
                        <p className="text-xs" style={subtle}>
                            Provide at least one phone number or email address. Lesotho phone numbers use +266 followed by 8 digits.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="relative">
                                <Label
                                    htmlFor="contactPhone"
                                    className="mb-2 flex items-center gap-1.5 text-sm font-semibold"
                                >
                                    <Phone className="h-3.5 w-3.5" />
                                    {gp.phone}
                                </Label>
                                <Input
                                    id="contactPhone"
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={8}
                                    className="pl-14"
                                    value={form.contact_phone.replace(/^\+266\s?/, '')}
                                    onChange={(e) =>
                                        setField(
                                            'contact_phone',
                                            e.target.value.replace(/\D/g, '').slice(0, 8)
                                                ? `+266 ${e.target.value.replace(/\D/g, '').slice(0, 8)}`
                                                : '',
                                        )
                                    }
                                    placeholder="58123456"
                                    aria-label={`${gp.phone} +266`}
                                    aria-required="false"
                                />
                                <span className="pointer-events-none absolute top-[2.4rem] left-3 text-sm text-muted-foreground">
                                    +266
                                </span>
                            </div>
                            <div className="relative">
                                <Label
                                    htmlFor="complainantMobilePhone"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    {gp.mobile}
                                </Label>
                                <Input
                                    id="complainantMobilePhone"
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={8}
                                    className="pl-14"
                                    value={form.complainant_mobile_phone.replace(/^\+266\s?/, '')}
                                    onChange={(e) =>
                                        setField(
                                            'complainant_mobile_phone',
                                            e.target.value.replace(/\D/g, '').slice(0, 8)
                                                ? `+266 ${e.target.value.replace(/\D/g, '').slice(0, 8)}`
                                                : '',
                                        )
                                    }
                                    placeholder="58123456"
                                    aria-label={`${gp.mobile} +266`}
                                />
                                <span className="pointer-events-none absolute top-[2.4rem] left-3 text-sm text-muted-foreground">
                                    +266
                                </span>
                            </div>
                            <div>
                                <Label
                                    htmlFor="contactEmail"
                                    className="mb-2 flex items-center gap-1.5 text-sm font-semibold"
                                >
                                    <Mail className="h-3.5 w-3.5" />
                                    {gp.email}
                                </Label>
                                <Input
                                    id="contactEmail"
                                    type="email"
                                    value={form.contact_email}
                                    onChange={(e) =>
                                        setField(
                                            'contact_email',
                                            e.target.value,
                                        )
                                    }
                                    placeholder={gp.emailPlaceholder}
                                />
                            </div>
                            <div>
                                <Label className="mb-2 block text-sm">
                                    {gp.preferredContactMethod}
                                </Label>
                                <Select
                                    value={form.preferred_contact_method}
                                    onValueChange={(v) =>
                                        setField('preferred_contact_method', v)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue
                                            placeholder={gp.selectContactMethod}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {methods.map(([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <p className="text-xs" style={subtle}>
                            {gp.contactInfoHelp}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
