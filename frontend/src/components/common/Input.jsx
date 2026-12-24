import { useId } from "react";
import { cn } from "../../utils/cn.js";

function Input({
    id,
    label,
    hint,
    error,
    className,
    inputClassName,
    ...props
}) {
    const generatedId = useId();
    const inputId = id || generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

    return (
        <div className={cn("grid gap-2", className)}>
            {label && (
                <label
                    className="text-sm font-semibold text-ink-800"
                    htmlFor={inputId}
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
                className={cn(
                    "min-h-12 w-full rounded-2xl border border-brand-100 bg-white px-4 text-sm text-ink-950 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100",
                    error && "border-rose-300 focus:border-rose-400 focus:ring-rose-100",
                    inputClassName
                )}
                {...props}
            />
            {hint && !error && (
                <p id={hintId} className="text-xs text-ink-600">{hint}</p>
            )}
            {error && (
                <p id={errorId} className="text-xs font-medium text-rose-600">
                    {error}
                </p>
            )}
        </div>
    );
}

export default Input;
