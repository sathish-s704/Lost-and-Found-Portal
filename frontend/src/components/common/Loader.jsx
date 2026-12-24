import { LoaderCircle } from "lucide-react";
import { cn } from "../../utils/cn.js";

function Loader({ label = "Loading", fullScreen = false, className }) {
    return (
        <div
            className={cn(
                "flex items-center justify-center gap-3 text-sm font-medium text-ink-600",
                fullScreen && "min-h-[60vh]",
                className
            )}
            role="status"
            aria-live="polite"
        >
            <LoaderCircle className="size-5 animate-spin text-brand-600" aria-hidden="true" />
            <span>{label}</span>
        </div>
    );
}

export default Loader;
