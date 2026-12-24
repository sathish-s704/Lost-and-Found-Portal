import { z } from "zod";
import { useEffect } from "react";
import { LoaderCircle, Save } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";
import Modal from "../common/Modal.jsx";
import useZodForm from "../../hooks/useZodForm.js";

const editReportSchema = z.object({
    title: z.string().trim().min(1, "Enter an item title.").max(150, "Title must be 150 characters or fewer."),
    description: z.string().trim().min(1, "Enter a description."),
    type: z.enum(["lost", "found"], { error: "Choose lost or found." }),
    category: z.string().trim().min(1, "Enter a category.").max(100, "Category must be 100 characters or fewer."),
    location: z.string().trim().min(1, "Enter a location.").max(255, "Location must be 255 characters or fewer."),
    date_occurred: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.").refine((value) => {
        const date = new Date(`${value}T00:00:00.000Z`);
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Choose a valid date.")
});

function ReportEditorModal({ item, onClose, onSave }) {
    const {
        formState: { errors, isSubmitting },
        handleSubmit,
        register,
        reset
    } = useZodForm(editReportSchema, {
        defaultValues: {
            title: "",
            description: "",
            type: "lost",
            category: "",
            location: "",
            date_occurred: ""
        },
        mode: "onBlur"
    });

    useEffect(() => {
        if (!item) return;
        reset({
            title: item.title || "",
            description: item.description || "",
            type: item.type || "lost",
            category: item.category || "",
            location: item.location || "",
            date_occurred: String(item.date_occurred || "").slice(0, 10)
        });
    }, [item, reset]);

    const submitChanges = async (values) => {
        try {
            await onSave(item.id, values);
            onClose();
        } catch (error) {
            const serverErrors = error.response?.data?.errors;
            if (Array.isArray(serverErrors)) {
                toast.error(serverErrors[0]?.message || "Check the report details and try again.");
            } else {
                toast.error(error.response?.data?.message || error.message || "Your report couldn’t be updated.");
            }
        }
    };

    return (
        <Modal
            className="max-w-2xl"
            onClose={onClose}
            open={Boolean(item)}
            title="Edit your report"
        >
            <p className="-mt-2 mb-5 text-sm leading-6 text-ink-500">
                Saving changes sends this report back for approval.
            </p>
            <form className="grid gap-4 sm:grid-cols-2" noValidate onSubmit={handleSubmit(submitChanges)}>
                <Input
                    className="sm:col-span-2"
                    error={errors.title?.message}
                    label="Item title"
                    maxLength={150}
                    {...register("title")}
                />
                <div className="grid gap-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-ink-800" htmlFor="edit-report-description">Description</label>
                    <textarea
                        aria-describedby={errors.description ? "edit-report-description-error" : undefined}
                        aria-invalid={Boolean(errors.description)}
                        className={`min-h-28 w-full resize-y rounded-2xl border bg-white px-4 py-3 text-sm text-ink-950 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 ${errors.description ? "border-rose-300" : "border-brand-100"}`}
                        id="edit-report-description"
                        {...register("description")}
                    />
                    {errors.description && <p className="text-xs font-medium text-rose-600" id="edit-report-description-error">{errors.description.message}</p>}
                </div>
                <div className="grid gap-2">
                    <label className="text-sm font-semibold text-ink-800" htmlFor="edit-report-type">Report type</label>
                    <select
                        className="min-h-12 rounded-2xl border border-brand-100 bg-white px-4 text-sm text-ink-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                        id="edit-report-type"
                        {...register("type")}
                    >
                        <option value="lost">Lost</option>
                        <option value="found">Found</option>
                    </select>
                </div>
                <Input
                    error={errors.category?.message}
                    label="Category"
                    maxLength={100}
                    {...register("category")}
                />
                <Input
                    className="sm:col-span-2"
                    error={errors.location?.message}
                    label="Location"
                    maxLength={255}
                    {...register("location")}
                />
                <Input
                    error={errors.date_occurred?.message}
                    label="Date occurred"
                    type="date"
                    {...register("date_occurred")}
                />
                <div className="flex items-end justify-end gap-3 sm:col-span-2">
                    <Button disabled={isSubmitting} onClick={onClose} variant="secondary">
                        Cancel
                    </Button>
                    <Button disabled={isSubmitting} type="submit">
                        {isSubmitting ? (
                            <>
                                <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                                Saving…
                            </>
                        ) : (
                            <>
                                <Save aria-hidden="true" size={16} />
                                Save changes
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

export default ReportEditorModal;
