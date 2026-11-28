import { Label } from '@/components/ui/label';
import { FileText, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import {
    ACCEPTED_MIME_TYPES,
    DANGER,
    MAX_ATTACHMENT_MB,
    MAX_ATTACHMENTS,
} from '@modules/Frontend/constants/grievance';
import { useGrievanceText } from '@modules/Frontend/hooks/use-grievance-text';
import type { PendingFile } from '@modules/Frontend/types/grievance';

export function FilePreview({
    file,
    className,
}: {
    file: PendingFile;
    className: string;
}) {
    if (
        file.file.type.startsWith('image/') &&
        file.file.type !== 'image/heic'
    ) {
        return (
            <img
                src={file.previewUrl}
                alt={file.file.name}
                className={className}
            />
        );
    }

    return (
        <div
            className={`${className} flex items-center justify-center`}
            style={{ background: 'var(--bg-raised)' }}
        >
            <FileText
                className="h-6 w-6"
                style={{ color: 'var(--text-secondary)' }}
            />
        </div>
    );
}

export function AttachmentsStep({
    files,
    onAdd,
    onRemove,
}: {
    files: PendingFile[];
    onAdd: (list: FileList | null) => void;
    onRemove: (id: string) => void;
}) {
    const gp = useGrievanceText();
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);

    return (
        <div className="space-y-4">
            <div>
                <Label className="mb-1 block text-sm font-semibold">
                    {gp.attachments}
                </Label>
                <p
                    className="mb-3 text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                >
                    Supporting files help the responsible office act faster. Up
                    to {MAX_ATTACHMENTS} files, including images, audio, video,
                    PDF, DOCX and XLSX, {MAX_ATTACHMENT_MB}MB each.
                </p>
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current?.click()}
                    onKeyDown={(e) =>
                        e.key === 'Enter' && inputRef.current?.click()
                    }
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragOver(false);
                        onAdd(e.dataTransfer.files);
                    }}
                    className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-6 py-10 text-center transition-colors"
                    style={{
                        borderColor: dragOver
                            ? 'var(--accent)'
                            : 'var(--border)',
                        background: dragOver
                            ? 'var(--bg-page)'
                            : 'var(--bg-raised)',
                    }}
                >
                    <UploadCloud
                        className="h-6 w-6"
                        style={{ color: 'var(--text-secondary)' }}
                    />
                    <p className="text-sm font-medium">
                        Drag files here, or click to browse
                    </p>
                    <p
                        className="text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        {files.length}/{MAX_ATTACHMENTS} added
                    </p>
                    <input
                        ref={inputRef}
                        type="file"
                        multiple
                        accept={ACCEPTED_MIME_TYPES.join(',')}
                        className="hidden"
                        onChange={(e) => {
                            onAdd(e.target.files);
                            e.target.value = '';
                        }}
                    />
                </div>
            </div>

            {files.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {files.map((f) => (
                        <div
                            key={f.id}
                            className="group relative overflow-hidden rounded-md border"
                            style={{
                                borderColor: f.error ? DANGER : 'var(--border)',
                            }}
                        >
                            <FilePreview
                                file={f}
                                className="h-24 w-full object-cover"
                            />
                            <button
                                type="button"
                                aria-label={`Remove ${f.file.name}`}
                                onClick={() => onRemove(f.id)}
                                className="absolute top-1 right-1 rounded-full p-1"
                                style={{ background: 'rgba(20,33,61,0.75)' }}
                            >
                                <X className="h-3 w-3 text-white" />
                            </button>
                            <p
                                className="truncate p-1.5 text-[10px]"
                                style={
                                    f.error
                                        ? { color: DANGER }
                                        : {
                                              color: 'var(--text-secondary)',
                                              background: 'var(--bg-raised)',
                                          }
                                }
                            >
                                {f.error ?? f.file.name}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
