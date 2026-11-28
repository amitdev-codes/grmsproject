import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ACCEPTED_MIME_TYPES,
    MAX_ATTACHMENT_MB,
    MAX_ATTACHMENTS,
} from '@modules/Frontend/constants/grievance';
import type { PendingFile } from '@modules/Frontend/types/grievance';

function validate(file: File): string | null {
    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
        return 'Unsupported file type';
    }

    if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) {
        return `Larger than ${MAX_ATTACHMENT_MB}MB`;
    }

    return null;
}

export function usePendingFiles() {
    const [files, setFiles] = useState<PendingFile[]>([]);
    // The ref is the source of truth so object URLs are created/revoked
    // outside of state updaters (which React may run twice in StrictMode).
    const ref = useRef<PendingFile[]>([]);

    const commit = (next: PendingFile[]) => {
        ref.current = next;
        setFiles(next);
    };

    const add = useCallback((list: FileList | null) => {
        if (!list) {
            return;
        }

        const room = MAX_ATTACHMENTS - ref.current.length;
        const incoming = Array.from(list).slice(0, Math.max(room, 0));
        const next: PendingFile[] = incoming.map((file) => ({
            id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
            file,
            previewUrl: URL.createObjectURL(file),
            error: validate(file),
        }));

        commit([...ref.current, ...next]);
    }, []);

    const remove = useCallback((id: string) => {
        const target = ref.current.find((p) => p.id === id);

        if (target) {
            URL.revokeObjectURL(target.previewUrl);
        }

        commit(ref.current.filter((p) => p.id !== id));
    }, []);

    const clear = useCallback(() => {
        ref.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        commit([]);
    }, []);

    // Revoke everything when the wizard unmounts.
    useEffect(
        () => () => {
            ref.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        },
        [],
    );

    const validFiles = useMemo(
        () => files.filter((f) => !f.error).map((f) => f.file),
        [files],
    );
    const allValid = files.every((f) => !f.error);

    return { files, add, remove, clear, validFiles, allValid };
}
