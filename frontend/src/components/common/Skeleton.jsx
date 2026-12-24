import { cn } from "../../utils/cn.js";

function Skeleton({ className, count = 1 }) {
    return (
        <div className="grid gap-3" aria-hidden="true">
            {Array.from({ length: count }, (_, index) => (
                <div
                    className={cn(
                        "animate-pulse rounded-2xl bg-brand-100/80",
                        className
                    )}
                    key={index}
                />
            ))}
        </div>
    );
}

export default Skeleton;
