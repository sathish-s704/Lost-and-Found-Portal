import { useState } from "react";
import { CalendarDays, MapPin, Package } from "lucide-react";

function formatItemDate(value) {
    if (!value) return "";

    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
    }).format(date);
}

function ItemCard({ item }) {
    const imageUrl = Array.isArray(item.images)
        ? item.images.find((url) => typeof url === "string" && url.length > 0)
        : "";
    const [imageFailed, setImageFailed] = useState(false);
    const isFound = item.type === "found";

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-brand-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/10">
            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-lilac via-white to-peach">
                {imageUrl && !imageFailed ? (
                    <img
                        alt={item.title ? `${item.title} photo` : "Reported item photo"}
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                        onError={() => setImageFailed(true)}
                        src={imageUrl}
                    />
                ) : (
                    <div className="grid size-full place-items-center bg-gradient-to-br from-[#EEEAFE] via-white to-[#FFF0E8] text-brand-300">
                        <span className="grid size-20 place-items-center rounded-[28px] border border-white/80 bg-white/75 shadow-lg">
                            <Package aria-hidden="true" size={38} strokeWidth={1.4} />
                        </span>
                    </div>
                )}
                <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold capitalize shadow-sm backdrop-blur ${isFound ? "bg-[#DFF7F1]/95 text-[#087E69]" : "bg-[#FFF0E8]/95 text-[#C84E37]"}`}>
                    {isFound ? "Found" : "Lost"}
                </span>
                {Array.isArray(item.images) && item.images.length > 1 && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-ink-950/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                        {item.images.length} photos
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="font-display text-lg font-semibold leading-snug text-ink-950 sm:text-xl">
                            {item.title}
                        </h2>
                        {item.category && (
                            <p className="mt-1.5 text-sm font-medium text-brand-700">{item.category}</p>
                        )}
                    </div>
                </div>
                {item.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-600">
                        {item.description}
                    </p>
                )}
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-5 text-xs text-ink-600">
                    {item.location && (
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                            <MapPin aria-hidden="true" className="shrink-0 text-brand-500" size={14} />
                            <span className="truncate">{item.location}</span>
                        </span>
                    )}
                    {item.date_occurred && (
                        <span className="inline-flex items-center gap-1.5">
                            <CalendarDays aria-hidden="true" className="shrink-0 text-brand-500" size={14} />
                            {formatItemDate(item.date_occurred)}
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}

export default ItemCard;
