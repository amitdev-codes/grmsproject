// @modules/Frontend/hooks/use-tab-query-param.ts
import { useEffect, useState } from 'react';

export function useTabQueryParam<T extends string>(
    initialTab: T,
    defaultTab: T,
) {
    const [tab, setTab] = useState<T>(initialTab);

    useEffect(() => {
        const url = new URL(window.location.href);

        if (tab === defaultTab) {
            url.searchParams.delete('tab');
        } else {
            url.searchParams.set('tab', tab);
        }

        window.history.replaceState(
            window.history.state,
            '',
            `${url.pathname}${url.search}${url.hash}`,
        );
    }, [tab, defaultTab]);

    return [tab, setTab] as const;
}
