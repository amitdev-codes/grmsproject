import { Loader2, Send } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DANGER } from '@modules/Frontend/constants/grievance';
import { sendCitizenMessage } from '@modules/Frontend/lib/grievance/api';
import { formatDateTime } from '@modules/Frontend/lib/grievance/format';
import type {
    GrievanceMessageT,
    TrackedGrievance,
} from '@modules/Frontend/types/grievance';

export function MessageThread({
    grievance,
    onSent,
}: {
    grievance: TrackedGrievance;
    onSent: (m: GrievanceMessageT) => void;
}) {
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const closed =
        grievance.status === 'closed' || grievance.status === 'rejected';

    async function handleSend() {
        const body = draft.trim();

        if (!body || sending) {
            return;
        }

        setSending(true);
        setError(null);

        try {
            const msg = await sendCitizenMessage(
                grievance.tracking_number,
                body,
                grievance.tracking_contact ?? '',
            );
            onSent(msg);
            setDraft('');
        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : 'Your message could not be sent.',
            );
        } finally {
            setSending(false);
        }
    }

    return (
        <div>
            <h3 className="mb-3 text-sm font-semibold">Messages</h3>
            <div
                className="mb-3 max-h-72 space-y-3 overflow-y-auto rounded-md border p-4"
                style={{ borderColor: 'var(--border)' }}
            >
                {grievance.messages.length === 0 && (
                    <p
                        className="text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        No messages yet.
                    </p>
                )}
                {grievance.messages.map((m) => {
                    const mine = m.sender === 'citizen';

                    return (
                        <div
                            key={m.id}
                            className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className="max-w-[80%] rounded-md px-3.5 py-2.5"
                                style={{
                                    background: mine
                                        ? 'var(--accent)'
                                        : 'var(--bg-raised)',
                                    color: mine
                                        ? '#14213D'
                                        : 'var(--text-primary)',
                                }}
                            >
                                <p className="text-sm leading-relaxed">
                                    {m.body}
                                </p>
                                <p
                                    className="mt-1 text-[10px]"
                                    style={{
                                        color: mine
                                            ? 'rgba(20,33,61,0.65)'
                                            : 'var(--text-secondary)',
                                    }}
                                >
                                    {mine ? 'You' : 'Officer'} -{' '}
                                    {formatDateTime(m.created_at)}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {!closed ? (
                <>
                    <div className="flex gap-2">
                        <Input
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder="Write a reply..."
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <Button
                            onClick={handleSend}
                            disabled={sending || !draft.trim()}
                            style={{
                                background: 'var(--accent)',
                                color: '#FFFFFF',
                            }}
                        >
                            {sending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                    {error && (
                        <p
                            role="alert"
                            className="mt-2 text-xs"
                            style={{ color: DANGER }}
                        >
                            {error}
                        </p>
                    )}
                </>
            ) : (
                <p
                    className="text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    This case is closed and no longer accepting messages.
                </p>
            )}
        </div>
    );
}
