import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { usePage } from '@inertiajs/react';
import { Mic, MicOff } from 'lucide-react';
import { DANGER } from '@modules/Frontend/constants/grievance';
import { useGrievanceMeta } from '@modules/Frontend/context/grievance-meta';
import { useGeminiDictation } from '@modules/Frontend/hooks/use-gemini-dictation';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import { MIN_DESCRIPTION_LENGTH } from '@modules/Frontend/lib/grievance/step-validation';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import type { FileGrievancePageProps } from '@modules/Frontend/types/grievance';
import type { StepProps } from '@modules/Frontend/types/grievance-form';
import { RequiredMark } from './required-mark';

export function DetailsStep({
    form,
    setField,
    setMetadata,
}: StepProps & { setMetadata: (key: string, value: string) => void }) {
    const gp = useGrievanceText();
    const { categories } = useGrievanceMeta();
    const page = usePage();
    const { speechToText } = page.props as typeof page.props &
        FileGrievancePageProps;
    const { lang } = useI18n();

    const speech = useGeminiDictation(
        lang === 'st' ? 'Sesotho' : (speechToText?.language ?? 'English'),
        (transcript) => {
            const existing = form.description.trimEnd();
            setField(
                'description',
                `${existing}${existing ? ' ' : ''}${transcript}`,
            );
        },
    );
    const voiceAvailable = speechToText?.enabled !== false;

    const category = categories.find((c) => c.id === form.category_id) ?? null;
    const remaining = MIN_DESCRIPTION_LENGTH - form.description.trim().length;

    return (
        <div className="space-y-5">
            <div>
                <Label
                    htmlFor="incidentDate"
                    className="mb-2 block text-sm font-semibold"
                >
                    {gp.whenHappened}
                </Label>
                <DatePicker
                    id="incidentDate"
                    value={form.incident_date}
                    onChange={(v: string) => setField('incident_date', v)}
                />
            </div>

            <div>
                <Label className="mb-2 block text-sm font-semibold">
                    {gp.happened}<RequiredMark />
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
                        disabled={!voiceAvailable || speech.transcribing}
                        aria-pressed={speech.recording}
                        onClick={speech.recording ? speech.stop : speech.start}
                        className="gap-1.5"
                    >
                        {speech.recording ? (
                            <MicOff className="h-4 w-4" />
                        ) : (
                            <Mic className="h-4 w-4" />
                        )}
                        {speech.recording ? gp.stopDictation : gp.dictate}
                    </Button>
                    <span
                        className="text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {!voiceAvailable
                              ? gp.speechError
                              : speech.transcribing
                                ? gp.speechTranscribing
                                : speech.recording
                                ? gp.speechListening
                                : gp.speechHint}
                    </span>
                    {speech.error && (
                        <span
                            role="alert"
                            className="w-full text-xs"
                            style={{ color: DANGER }}
                        >
                            {speech.error || gp.speechError}
                        </span>
                    )}
                </div>

                <Textarea
                    value={form.description}
                    onChange={(e) => setField('description', e.target.value)}
                    placeholder={gp.describePlaceholder}
                    className="min-h-35"
                />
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
                        setField('people_involved', e.target.value)
                    }
                    placeholder={gp.peopleInvolvedPlaceholder}
                    className="min-h-20"
                />
            </div>

            <div>
                <Label
                    htmlFor="requestedResolution"
                    className="mb-2 block text-sm font-semibold"
                >
                    {gp.requestedResolution}
                </Label>
                <Textarea
                    id="requestedResolution"
                    value={form.requested_resolution}
                    onChange={(e) =>
                        setField('requested_resolution', e.target.value)
                    }
                    placeholder={gp.requestedResolutionPlaceholder}
                    className="min-h-20"
                />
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
                    />
                </div>
            ))}
        </div>
    );
}
