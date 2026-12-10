import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Mic, MicOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DANGER } from '@modules/Frontend/constants/grievance';
import { useGrievanceMeta } from '@modules/Frontend/context/grievance-meta';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import { useSpeechToText } from '@modules/Frontend/hooks/use-speech-to-text';
import { suggestGrievanceCategory } from '@modules/Frontend/lib/grievance/api';
import { MIN_DESCRIPTION_LENGTH } from '@modules/Frontend/lib/grievance/step-validation';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import type { StepProps } from '@modules/Frontend/types/grievance-form';
import { RequiredMark } from './required-mark';

export function DetailsStep({
    form,
    setField,
    setMetadata,
}: StepProps & { setMetadata: (key: string, value: string) => void }) {
    const gp = useGrievanceText();
    const { categories } = useGrievanceMeta();
    const { lang } = useI18n();
    const manualCategoryRef = useRef(form.category_id !== null);
    const suggestedCategoryRef = useRef<number | null>(null);
    const [manualCategory, setManualCategory] = useState(
        form.category_id !== null,
    );
    const [categorySuggestion, setCategorySuggestion] = useState<{
        description: string;
        status: 'suggested' | 'failed';
    } | null>(null);
    const currentDate = new Date();
    const maxIncidentDate = `${currentDate.getFullYear()}-${String(
        currentDate.getMonth() + 1,
    ).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;

    const setDescription = (description: string) => {
        if (suggestedCategoryRef.current !== null) {
            suggestedCategoryRef.current = null;
            setField('category_id', null);
        }

        setField('description', description);
    };
    const speech = useSpeechToText(
        lang === 'st' ? 'st-LS' : 'en-ZA',
        (transcript) => {
            const existing = form.description.trimEnd();
            setDescription(
                `${existing}${existing ? ' ' : ''}${transcript}`.slice(0, 500),
            );
        },
    );
    const category = categories.find((c) => c.id === form.category_id) ?? null;
    const remaining = MIN_DESCRIPTION_LENGTH - form.description.trim().length;
    const description = form.description.trim();
    const visibleCategoryStatus = manualCategory
        ? 'idle'
        : description.length < MIN_DESCRIPTION_LENGTH
          ? 'idle'
          : categorySuggestion?.description === description
            ? categorySuggestion.status
            : 'loading';

    useEffect(() => {
        let cancelled = false;
        const currentDescription = form.description.trim();

        if (manualCategoryRef.current) {
            return;
        }

        if (currentDescription.length < MIN_DESCRIPTION_LENGTH) {
            return;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            void suggestGrievanceCategory(currentDescription, controller.signal)
                .then((categoryId) => {
                    if (cancelled || manualCategoryRef.current) {
                        return;
                    }

                    suggestedCategoryRef.current = categoryId;
                    setField('category_id', categoryId);
                    setCategorySuggestion({
                        description: currentDescription,
                        status: 'suggested',
                    });
                })
                .catch((error: unknown) => {
                    if (
                        !cancelled &&
                        !manualCategoryRef.current &&
                        !(
                            error instanceof DOMException &&
                            error.name === 'AbortError'
                        )
                    ) {
                        setCategorySuggestion({
                            description: currentDescription,
                            status: 'failed',
                        });
                    }
                });
        }, 700);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [form.description, setField]);

    return (
        <div className="space-y-5">
            <div>
                <Label
                    htmlFor="incidentDate"
                    className="mb-2 block text-sm font-semibold"
                >
                    {gp.whenHappened}
                    <RequiredMark />
                </Label>
                <DatePicker
                    id="incidentDate"
                    value={form.incident_date}
                    max={maxIncidentDate}
                    onChange={(v: string) => setField('incident_date', v)}
                />
            </div>

            <div>
                <Label className="mb-2 block text-sm font-semibold">
                    {gp.happened}
                    <RequiredMark />
                </Label>

                <div
                    className="mb-2 flex flex-wrap items-center gap-2 rounded-md border p-3"
                    style={{
                        borderColor: 'var(--border)',
                        background: 'var(--bg-page)',
                    }}
                >
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!speech.supported}
                        aria-pressed={speech.listening}
                        onClick={speech.listening ? speech.stop : speech.start}
                        className="gap-1.5"
                    >
                        {speech.listening ? (
                            <MicOff className="h-4 w-4" />
                        ) : (
                            <Mic className="h-4 w-4" />
                        )}
                        {speech.listening ? gp.stopDictation : gp.dictate}
                    </Button>
                    <span
                        className="text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {!speech.supported
                            ? gp.speechUnsupported
                            : speech.listening
                              ? gp.speechListening
                              : gp.speechHint}
                    </span>
                    {speech.error && (
                        <span
                            role="alert"
                            className="w-full text-xs"
                            style={{ color: DANGER }}
                        >
                            {gp.speechError}
                        </span>
                    )}
                </div>

                <Textarea
                    value={form.description}
                    onChange={(e) =>
                        setDescription(e.target.value.slice(0, 500))
                    }
                    placeholder={gp.describePlaceholder}
                    className="min-h-35"
                    maxLength={500}
                />
                <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    Maximum 500 characters.
                </p>
                <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    {remaining > 0
                        ? gp.moreCharsNeeded.replace(
                              '{count}',
                              String(remaining),
                          )
                        : gp.detailsReady}
                </p>
            </div>

            <div>
                <Label
                    htmlFor="peopleInvolved"
                    className="mb-2 block text-sm font-semibold"
                >
                    {gp.whoInvolved}
                </Label>
                <Textarea
                    id="peopleInvolved"
                    value={form.people_involved}
                    onChange={(e) =>
                        setField(
                            'people_involved',
                            e.target.value.slice(0, 500),
                        )
                    }
                    placeholder={gp.peopleInvolvedPlaceholder}
                    className="min-h-20"
                    maxLength={500}
                />
                <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    Maximum 500 characters.
                </p>
            </div>

            <div>
                <Label className="mb-2 block text-sm font-semibold">
                    {gp.category}
                    <RequiredMark />
                </Label>
                <Select
                    value={
                        form.category_id === null
                            ? ''
                            : String(form.category_id)
                    }
                    onValueChange={(value) => {
                        manualCategoryRef.current = true;
                        setManualCategory(true);
                        suggestedCategoryRef.current = null;
                        setField('category_id', value ? Number(value) : null);
                    }}
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder={gp.selectAbout} />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map((item) => (
                            <SelectItem key={item.id} value={String(item.id)}>
                                <span className="flex items-center gap-2">
                                    {item.name}
                                    {item.name_st && ` (${item.name_st})`}
                                    {item.is_sensitive && (
                                        <Badge
                                            variant="outline"
                                            className="font-mono text-[10px]"
                                            style={{
                                                borderColor: DANGER,
                                                color: DANGER,
                                            }}
                                        >
                                            {gp.sensitive}
                                        </Badge>
                                    )}
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <p
                    className="mt-1.5 text-xs"
                    style={{
                        color:
                            visibleCategoryStatus === 'failed'
                                ? DANGER
                                : 'var(--text-secondary)',
                    }}
                    aria-live="polite"
                    role={
                        visibleCategoryStatus === 'failed' ? 'alert' : undefined
                    }
                >
                    {visibleCategoryStatus === 'loading'
                        ? gp.aiCategoryLoading
                        : visibleCategoryStatus === 'suggested'
                          ? gp.aiCategorySuggested
                          : visibleCategoryStatus === 'failed'
                            ? gp.aiCategoryFailed
                            : gp.manualCategoryHelp}
                </p>
                {category && (
                    <p
                        className="mt-1.5 text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {gp.selectedCategory}{' '}
                        <span className="font-medium">{category.name}</span>
                        {category.name_st && ` (${category.name_st})`}
                        {category.is_sensitive && ' — Sensitive case'}
                    </p>
                )}
            </div>

            {category?.form_fields?.map((f) => (
                <div key={f.key}>
                    <Label className="mb-2 block text-sm font-semibold">
                        {f.label}
                    </Label>
                    <Input
                        value={form.metadata[f.key] ?? ''}
                        onChange={(e) => setMetadata(f.key, e.target.value)}
                        placeholder={f.placeholder}
                        maxLength={50}
                    />
                    <p
                        className="mt-1 text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        Maximum 50 characters.
                    </p>
                </div>
            ))}
        </div>
    );
}
