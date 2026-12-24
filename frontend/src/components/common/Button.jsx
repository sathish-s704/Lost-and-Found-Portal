import { cn } from "../../utils/cn.js";

const variants = {
    primary: "bg-brand-600 text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700",
    secondary: "border border-brand-100 bg-white text-brand-700 hover:border-brand-200 hover:bg-brand-50",
    ghost: "text-ink-600 hover:bg-brand-50 hover:text-brand-700",
    dark: "bg-ink-950 text-white hover:bg-ink-800"
};

const sizes = {
    sm: "min-h-9 px-4 text-sm",
    md: "min-h-11 px-5 text-sm",
    lg: "min-h-13 px-6 text-base"
};

function Button({
    as: Component = "button",
    variant = "primary",
    size = "md",
    type = "button",
    className,
    children,
    ...props
}) {
    return (
        <Component
            className={cn(
                "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 hover:-translate-y-0.5 focus-visible:outline-brand-400 disabled:pointer-events-none disabled:opacity-50",
                variants[variant] || variants.primary,
                sizes[size] || sizes.md,
                className
            )}
            {...(Component === "button" ? { type } : {})}
            {...props}
        >
            {children}
        </Component>
    );
}

export default Button;
