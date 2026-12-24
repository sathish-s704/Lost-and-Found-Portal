import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../utils/cn.js";

function BrandLogo({ to = "/", light = false, className }) {
    return (
        <Link
            aria-label="FindIt home"
            className={cn("inline-flex items-center gap-3", className)}
            to={to}
        >
            <span className="grid size-10 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/25">
                <Search size={20} strokeWidth={2.5} />
            </span>
            <span
                className={cn(
                    "font-display text-xl font-bold tracking-tight",
                    light ? "text-white" : "text-ink-950"
                )}
            >
                FindIt<span className="text-brand-500">.</span>
            </span>
        </Link>
    );
}

export default BrandLogo;
