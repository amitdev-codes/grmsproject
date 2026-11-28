import React, { useEffect, useMemo, useState } from 'react';
import {
    STATUS_META,
} from '@modules/Frontend/types/statusMeta';
import { STATUS_ORDER } from '@modules/Frontend/constants/grievance';
import { fetchCategories, fetchDistricts } from '@modules/Frontend/lib/grievance/api';
import type {
    ApiCategory,
    ApiDistrict,
    GrievanceMetaContextValue,
} from '@modules/Frontend/types/grievance';

const GrievanceMetaContext = React.createContext<GrievanceMetaContextValue | null>(null);

export function useGrievanceMeta(): GrievanceMetaContextValue {
    const ctx = React.useContext(GrievanceMetaContext);

    if (!ctx) {
        throw new Error('useGrievanceMeta must be used within GrievanceMetaProvider');
    }

    return ctx;
}

export function GrievanceMetaProvider({ children }: { children: React.ReactNode }) {
    const [categories, setCategories] = useState<ApiCategory[]>([]);
    const [districts, setDistricts] = useState<ApiDistrict[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const [cats, dists] = await Promise.all([fetchCategories(), fetchDistricts()]);

                if (cancelled) {
                    return;
                }

                setCategories(cats);
                setDistricts(dists);
            } catch {
                if (!cancelled) {
                    setError("We couldn't load the form options. Please refresh the page.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    const value = useMemo(
        () => ({
            categories,
            districts,
            statusMeta: STATUS_META,
            statusOrder: STATUS_ORDER,
            loading,
            error,
        }),
        [categories, districts, loading, error],
    );

    return <GrievanceMetaContext.Provider value={value}>{children}</GrievanceMetaContext.Provider>;
}
