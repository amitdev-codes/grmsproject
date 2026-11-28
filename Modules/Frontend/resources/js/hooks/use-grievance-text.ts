import { useMemo } from 'react';
import { DEFAULT_GRIEVANCE_TEXT } from '@modules/Frontend/constants/grievance-text';
import type { GrievanceText } from '@modules/Frontend/constants/grievance-text';
import { useI18n } from '../pages/site-shared'; // adjust path to wherever site-shared lives

/**
 * Translated strings with English defaults filled in for anything missing,
 * so a key absent from a translation file never renders as `undefined`.
 */
export function useGrievanceText(): GrievanceText {
    const { t } = useI18n();
    const translated = t.grievancePage as Partial<GrievanceText> | undefined;

    return useMemo(
        () => ({ ...DEFAULT_GRIEVANCE_TEXT, ...(translated ?? {}) }),
        [translated],
    );
}
