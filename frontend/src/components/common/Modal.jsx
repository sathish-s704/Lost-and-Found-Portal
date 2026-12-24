import { useEffect, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Button from "./Button.jsx";

function Modal({ open, onClose, title, children, className = "" }) {
    const titleId = useId();

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const previousOverflow = document.body.style.overflow;
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink-950/45 p-4 backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            onClose();
                        }
                    }}
                >
                    <motion.section
                        aria-labelledby={title ? titleId : undefined}
                        aria-label={title ? undefined : "Dialog"}
                        aria-modal="true"
                        className={`w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl shadow-ink-950/20 sm:p-8 ${className}`}
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.98 }}
                        onMouseDown={(event) => event.stopPropagation()}
                        role="dialog"
                    >
                        <div className="mb-5 flex items-start justify-between gap-4">
                            {title && (
                                <h2
                                    className="font-display text-xl font-semibold text-ink-950"
                                    id={titleId}
                                >
                                    {title}
                                </h2>
                            )}
                            <Button
                                aria-label="Close dialog"
                                className="ml-auto size-10 min-h-10 p-0"
                                onClick={onClose}
                                variant="ghost"
                            >
                                <X size={18} />
                            </Button>
                        </div>
                        {children}
                    </motion.section>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default Modal;
