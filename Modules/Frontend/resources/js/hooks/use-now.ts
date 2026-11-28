import { useEffect, useState } from 'react';

/** Current time in ms, refreshed on an interval. `null` until the first tick. */
export function useNow(refreshMs = 60000): number | null {
    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        const tick = () => {
            if (!cancelled) {
                setNow(Date.now());
            }
        };

        // Deferred so it isn't a synchronous setState call in the effect body.
        Promise.resolve().then(tick);
        const id = setInterval(tick, refreshMs);

        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, [refreshMs]);

    return now;
}
