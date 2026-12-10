import { ROADS_SLIDE_INTERVAL_MS, ROAD_IMAGES } from '../../constants/landing-page/roads';
import { useAutoSlider } from '../../hooks/landing-page/use-auto-slider';
import { useI18n } from '../../pages/site-shared';

export function RoadsSlider() {
    const { t } = useI18n();
    const roads = ROAD_IMAGES.map((image, index) => ({
        image,
        ...t.gallery.slides[index],
    }));
    const [slide, setSlide] = useAutoSlider(
        roads.length,
        ROADS_SLIDE_INTERVAL_MS,
    );

    return (
        <section
            className="mx-auto max-w-7xl px-4 py-12 3xl:px-8 3xl:py-16"
            aria-label={t.gallery.label}
        >
            <div
                className="relative h-64 w-full overflow-hidden rounded-md border md:h-80 3xl:h-[28rem]"
                style={{ borderColor: 'var(--border)' }}
            >
                {roads.map((road, index) => (
                    <img
                        key={`${road.image}-${index}`}
                        src={road.image}
                        alt={road.caption}
                        className={`absolute inset-0 h-full w-full object-cover transition-all duration-1200 ease-out ${
                            index === slide
                                ? 'scale-100 opacity-100'
                                : 'scale-105 opacity-0'
                        }`}
                    />
                ))}
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/75 to-transparent p-5 text-white 3xl:gap-6 3xl:p-8">
                    <div className="min-w-0">
                        <span className="mb-1 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur">
                            {roads[slide].category}
                        </span>
                        <p className="truncate text-base font-medium md:text-lg 3xl:text-xl">
                            {roads[slide].caption}
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        {roads.map((road, index) => (
                            <button
                                key={`${road.image}-dot-${index}`}
                                type="button"
                                onClick={() => setSlide(index)}
                                aria-label={t.gallery.showImage.replace(
                                    ':number',
                                    String(index + 1),
                                )}
                                aria-current={slide === index}
                                className={`h-2.5 w-2.5 rounded-full border border-white transition-colors 3xl:h-3.5 3xl:w-3.5 ${
                                    slide === index
                                        ? 'bg-white'
                                        : 'bg-transparent'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-3 grid grid-cols-5 gap-2 3xl:mt-5 3xl:gap-3">
                {roads.map((road, index) => (
                    <button
                        key={`${road.image}-thumb-${index}`}
                        type="button"
                        onClick={() => setSlide(index)}
                        aria-label={t.gallery.showCategory.replace(
                            ':category',
                            road.category,
                        )}
                        className={`relative overflow-hidden rounded-md border transition-all ${
                            slide === index
                                ? 'ring-2 ring-(--accent)'
                                : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <img
                            src={road.image}
                            alt={road.category}
                            className="h-16 w-full object-cover 3xl:h-24"
                        />
                    </button>
                ))}
            </div>
        </section>
    );
}
