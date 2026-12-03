import { FileText, ImagePlus } from 'lucide-react';
import { useI18n } from '@modules/Frontend/pages/site-shared';
import type { AttachmentT } from '@modules/Frontend/types/grievance';

const IMAGE_EXT = /\.(jpe?g|png|webp|heic|gif)$/i;

export function AttachmentsGallery({
    attachments,
}: {
    attachments: AttachmentT[];
}) {
    const { t } = useI18n();

    if (attachments.length === 0) {
        return null;
    }

    return (
        <div>
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
                <ImagePlus className="h-3.5 w-3.5" /> {t.track.filesSubmitted}
            </h3>
            <div className="flex flex-wrap gap-2">
                {attachments.map((a) => (
                    <a
                        key={a.id}
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                        title={a.original_filename}
                    >
                        {IMAGE_EXT.test(a.original_filename) ? (
                            <img
                                src={a.url}
                                alt={a.original_filename}
                                className="h-16 w-16 rounded-md border object-cover"
                                style={{ borderColor: 'var(--border)' }}
                            />
                        ) : (
                            <div
                                className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-md border p-1"
                                style={{
                                    borderColor: 'var(--border)',
                                    background: 'var(--bg-raised)',
                                }}
                            >
                                <FileText
                                    className="h-5 w-5"
                                    style={{ color: 'var(--text-secondary)' }}
                                />
                                <span className="w-full truncate text-center text-[9px]">
                                    {a.original_filename}
                                </span>
                            </div>
                        )}
                    </a>
                ))}
            </div>
        </div>
    );
}
