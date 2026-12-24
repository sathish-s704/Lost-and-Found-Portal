import { cn } from "../../utils/cn.js";

function PageContainer({ as: Component = "div", className, children, ...props }) {
    return (
        <Component
            className={cn("mx-auto w-full max-w-7xl px-5 sm:px-7 lg:px-8", className)}
            {...props}
        >
            {children}
        </Component>
    );
}

export default PageContainer;
