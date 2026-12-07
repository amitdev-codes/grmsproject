import { useEffect, useState } from 'react';
import { TICKET_CYCLE_MS } from '../../constants//landing-page/ticket';
import { TICKET_ICONS } from '../../lookup/landing-page/icons';

export function useTicketCycle(intervalMs = TICKET_CYCLE_MS) {
    const [stage, setStage] = useState(0);

    useEffect(() => {
        const id = setInterval(
            () => setStage((s) => (s + 1) % TICKET_ICONS.length),
            intervalMs,
        );

        return () => clearInterval(id);
    }, [intervalMs]);

    return stage;
}
