import { CalendarDays, MapPin, Package } from "lucide-react";
import { cn } from "../../utils/cn.js";

const statusStyles = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-emerald-50 text-emerald-700",
    rejected: "bg-rose-50 text-rose-700",
    returned: "bg-brand-50 text-brand-700"
};

function ItemCard({ item }) {
    const status = item.status || "pending";
    const statusStyle = Object.hasOwn(statusStyles, status)
        ? statusStyles[status]
        : statusStyles.pending;
    const dateOccurred = item.date_occurred || item.dateOccurred;

    return (
        <article className="group overflow-hidden rounded-[26px] border border-brand-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10">
            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-lilac via-white to-peach">
                {item.imageUrl ? (
                    <img
                        alt={item.title}
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                        src={item.imageUrl}
                    />
                ) : (
                    <div className="grid size-full place-items-center text-brand-300">
                        <Package aria-hidden="true" size={42} strokeWidth={1.4} />
                    </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold capitalize text-brand-700 shadow-sm backdrop-blur">
                    {item.type || "item"}
                </span>
                <span className={cn("absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold capitalize", statusStyle)}>
                    {status}
                </span>
            </div>
            <div className="grid gap-4 p-5">
                <div>
                    <h3 className="font-display text-lg font-semibold text-ink-950">
                        {item.title}
                    </h3>
                    {item.category && (
                        <p className="mt-1 text-sm text-ink-600">{item.category}</p>
                    )}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-600">
                    {item.location && (
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin aria-hidden="true" size={14} />
                            {item.location}
                        </span>
                    )}
                    {dateOccurred && (
                        <span className="inline-flex items-center gap-1.5">
                            <CalendarDays aria-hidden="true" size={14} />
                            {dateOccurred}
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}

export default ItemCard;
