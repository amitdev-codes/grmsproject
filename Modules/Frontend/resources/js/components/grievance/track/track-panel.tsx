import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, MapPin, Search, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { DANGER } from '@modules/Frontend/constants/grievance';
import { useTrackGrievance } from '@modules/Frontend/hooks/use-track-grievance';
import { formatDate } from '@modules/Frontend/lib/grievance/format';
import { PriorityBadge } from '../shared/priority-badge';
import { StatusBadge } from '../shared/status-badge';
import { AttachmentsGallery } from './attachments-gallery';
import { RatingWidget } from './rating-widget';
import { SlaBanner } from './sla-banner';
import { Timeline } from './timeline';

const cardStyle = {
    borderColor: 'var(--border)',
    background: 'var(--bg-raised)',
};

export function TrackGrievancePanel({
    prefillRef,
    prefillContact,
}: {
    prefillRef: string | null;
    prefillContact: string;
}) {
    const [reference, setReference] = useState(prefillRef ?? '');
    const { loading, notFound, grievance, track, recordSatisfaction } =
        useTrackGrievance(prefillRef, prefillContact);

    return (
        <div className="space-y-6">
            <Card className="border" style={cardStyle}>
                <CardContent className="p-6">
                    <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                        <div>
                            <Label className="mb-2 block text-sm font-semibold">
                                Tracking number, grievance reference, phone or
                                email
                            </Label>
                            <Input
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                placeholder="Enter TRK/GRM number, filing phone or email"
                                className="font-mono"
                            />
                        </div>
                        <Button
                            onClick={() => track(reference, '')}
                            disabled={loading || !reference.trim()}
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Search className="h-4 w-4" />
                            )}
                            <span className="ml-1.5">Track</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {notFound && (
                <Alert style={{ borderColor: DANGER }}>
                    <AlertDescription style={{ color: DANGER }}>
                        We couldn't find a grievance matching those details.
                        Search using a tracking number, formal grievance
                        reference, or the phone or email used when filing. If a
                        phone or email matches multiple grievances, search by
                        the specific grievance number.
                    </AlertDescription>
                </Alert>
            )}

            {grievance && (
                <div className="space-y-6">
                    <SlaBanner grievance={grievance} />

                    {grievance.escalation && (
                        <Alert
                            style={{
                                borderColor: DANGER,
                                background: 'rgba(179,38,30,0.06)',
                            }}
                        >
                            <ShieldAlert
                                className="h-4 w-4"
                                style={{ color: DANGER }}
                            />
                            <AlertDescription style={{ color: DANGER }}>
                                Escalated to {grievance.escalation.level} on{' '}
                                {formatDate(grievance.escalation.escalated_at)}:{' '}
                                {grievance.escalation.reason}
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="grid gap-6 md:grid-cols-2">
                        <Card
                            className="border"
                            style={{
                                borderColor: 'var(--border)',
                                background: 'var(--bg-page)',
                            }}
                        >
                            <CardContent className="p-6">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p
                                            className="font-mono text-xs"
                                            style={{
                                                color: 'var(--text-secondary)',
                                            }}
                                        >
                                            {grievance.tracking_number}
                                        </p>
                                        {grievance.reference_number && (
                                            <p
                                                className="font-mono text-xs"
                                                style={{
                                                    color: 'var(--text-secondary)',
                                                }}
                                            >
                                                Formal reference:{' '}
                                                {grievance.reference_number}
                                            </p>
                                        )}
                                        <h2 className="font-display text-xl font-semibold">
                                            {grievance.category_name}
                                        </h2>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <StatusBadge
                                            status={grievance.status}
                                        />
                                        <PriorityBadge
                                            priority={grievance.priority}
                                        />
                                    </div>
                                </div>
                                <p
                                    className="mb-4 text-sm leading-relaxed"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {grievance.description}
                                </p>
                                <div
                                    className="flex flex-wrap gap-x-6 gap-y-1 text-xs"
                                    style={{ color: 'var(--text-secondary)' }}
                                >
                                    {grievance.division_name && (
                                        <span>
                                            Handled by {grievance.division_name}
                                        </span>
                                    )}
                                    {grievance.location_description && (
                                        <span className="flex items-center gap-1">
                                            <MapPin className="h-3 w-3" />{' '}
                                            {grievance.location_description}
                                        </span>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border" style={cardStyle}>
                            <CardContent className="space-y-6 p-6">
                                <div>
                                    <h3 className="mb-4 text-sm font-semibold">
                                        Case timeline
                                    </h3>
                                    <Timeline
                                        history={grievance.history}
                                        currentStatus={grievance.status}
                                    />
                                </div>
                                <AttachmentsGallery
                                    attachments={grievance.attachments}
                                />
                            </CardContent>
                        </Card>

                        {(grievance.status === 'resolved' ||
                            grievance.status === 'closed') && (
                            <RatingWidget
                                grievance={grievance}
                                onRecorded={recordSatisfaction}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
