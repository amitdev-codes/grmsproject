import { useEffect, useState } from 'react';

export function useAutoSlider(length: number, intervalMs: number) {
    const [slide, setSlide] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setSlide((current) => (current + 1) % length);
        }, intervalMs);

        return () => clearInterval(id);
    }, [length, intervalMs]);

    return [slide, setSlide] as const;
}
