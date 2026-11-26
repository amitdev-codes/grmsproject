// components/review/attachment-card.tsx
import { useTranslation } from '@/hooks/use-translation';
import { Download } from 'lucide-react';

interface Attachment {
    id: number;
    file_name: string;
    mime_type: string;
    size: number;
    url: string;
}

export function AttachmentCard({ attachment }: { attachment: Attachment }) {
    const { t } = useTranslation();
    const { file_name, mime_type, size, url } = attachment;
    const sizeMb = (size / 1024 / 1024).toFixed(2);

    return (
        <article className="overflow-hidden rounded-md border">
            <div className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{file_name}</p>
                    <p className="text-xs text-muted-foreground">
                        {mime_type} · {sizeMb} MB
                    </p>
                </div>
                <a
                    href={url}
                    download={file_name}
                    className="inline-flex shrink-0 items-center gap-1 text-sm text-primary hover:underline"
                >
                    <Download className="size-4" />
                    {t('Download')}
                </a>
            </div>

            {mime_type.startsWith('image/') && (
                <a href={url} target="_blank" rel="noreferrer">
                    <img
                        src={url}
                        alt={file_name}
                        className="h-40 w-full bg-muted object-contain"
                    />
                </a>
            )}
            {mime_type === 'application/pdf' && (
                <iframe
                    title={file_name}
                    src={url}
                    className="h-44 w-full border-t"
                />
            )}
            {mime_type.startsWith('audio/') && (
                <audio
                    controls
                    preload="metadata"
                    src={url}
                    className="w-full px-3 pb-3"
                />
            )}
            {mime_type.startsWith('video/') && (
                <video
                    controls
                    preload="metadata"
                    src={url}
                    className="h-40 w-full bg-black object-contain"
                />
            )}
        </article>
    );
}
