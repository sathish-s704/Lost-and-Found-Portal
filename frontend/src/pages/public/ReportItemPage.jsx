import { useState } from "react";
import { z } from "zod";
import { Controller } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    ClipboardCheck,
    LoaderCircle,
    MapPin,
    Package,
    ShieldCheck,
    Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import ImageDropzone from "../../components/items/ImageDropzone.jsx";
import Input from "../../components/common/Input.jsx";
import PageContainer from "../../components/layout/PageContainer.jsx";
import useZodForm from "../../hooks/useZodForm.js";
import api from "../../services/api.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedMimeTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const stepFields = [
    ["title", "description", "type", "category"],
    ["location", "date_occurred"],
    ["images"]
];
const steps = [
    { title: "Item details", subtitle: "What are we looking for?" },
    { title: "Where & when", subtitle: "Add the useful clues." },
    { title: "Photos", subtitle: "Help others recognize it." }
];
const reportFields = new Set(["title", "description", "type", "category", "location", "date_occurred"]);

const imageSchema = z.custom(
    (file) => typeof File !== "undefined" && file instanceof File,
    "Choose a valid image file."
).refine((file) => file.size <= MAX_FILE_SIZE, "Each image must be 5 MB or smaller.")
    .refine((file) => allowedMimeTypes.has(file.type.toLowerCase()), "Choose a JPG, JPEG, PNG, or WEBP image.");

const reportSchema = z.object({
    title: z.string().trim().min(1, "Enter an item title.").max(150, "Title must be 150 characters or fewer."),
    description: z.string().trim().min(1, "Describe the item and any details that could help identify it."),
    type: z.string().refine((value) => value === "lost" || value === "found", "Choose whether the item was lost or found."),
    category: z.string().trim().min(1, "Enter an item category.").max(100, "Category must be 100 characters or fewer."),
    location: z.string().trim().min(1, "Enter the location.").max(255, "Location must be 255 characters or fewer."),
    date_occurred: z.string().trim().min(1, "Choose when the item was lost or found.").refine((value) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const date = new Date(`${value}T00:00:00.000Z`);
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Choose a valid date."),
    images: z.array(imageSchema).max(3, "Choose no more than 3 images.")
});

function ReportProgress({ activeStep }) {
    const progress = ((activeStep + 1) / steps.length) * 100;

    return (
        <div className="mb-8">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                <span className="text-brand-700">Step {activeStep + 1} of {steps.length}</span>
                <span className="text-ink-400">{steps[activeStep].title}</span>
            </div>
            <div aria-label={`Step ${activeStep + 1} of ${steps.length}`} className="h-2 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={activeStep + 1}>
                <motion.div
                    animate={{ width: `${progress}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-600 via-[#8066EE] to-[#A78BFA]"
                    transition={{ duration: 0.35, ease: "easeOut" }}
                />
            </div>
            <ol className="mt-4 grid grid-cols-3 gap-2">
                {steps.map(({ title }, index) => (
                    <li className="flex items-center gap-2" key={title}>
                        <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                            index < activeStep
                                ? "bg-[#DFF7F1] text-[#087E69]"
                                : index === activeStep
                                    ? "bg-brand-600 text-white"
                                    : "bg-brand-50 text-ink-400"
                        }`}>
                            {index < activeStep ? <Check aria-hidden="true" size={14} /> : index + 1}
                        </span>
                        <span className={`hidden truncate text-xs font-semibold sm:block ${index === activeStep ? "text-ink-800" : "text-ink-400"}`}>
                            {title}
                        </span>
                    </li>
                ))}
            </ol>
        </div>
    );
}

function ReportItemPage() {
    const [activeStep, setActiveStep] = useState(0);
    const [createdItemId, setCreatedItemId] = useState(null);
    const [createdMessage, setCreatedMessage] = useState("");
    const [creationError, setCreationError] = useState("");
    const [creationUncertain, setCreationUncertain] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [uploadRequiresLogin, setUploadRequiresLogin] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [complete, setComplete] = useState(false);
    const {
        control,
        formState: { errors, isSubmitting },
        handleSubmit,
        register,
        reset,
        trigger,
        watch,
        setError
    } = useZodForm(reportSchema, {
        defaultValues: {
            title: "",
            description: "",
            type: "",
            category: "",
            location: "",
            date_occurred: "",
            images: []
        },
        mode: "onBlur"
    });
    const values = watch();

    const goToNextStep = async (event) => {
        event.preventDefault();
        const isCurrentStepValid = await trigger(stepFields[activeStep], { shouldFocus: true });
        if (isCurrentStepValid) setActiveStep((current) => Math.min(current + 1, steps.length - 1));
    };

    const uploadImages = async (itemId, images) => {
        if (images.length === 0) {
            setComplete(true);
            toast.success(createdMessage || "Your item report was submitted.");
            return;
        }

        const formData = new FormData();
        images.forEach((image) => formData.append("images", image, image.name));
        setUploadError("");
        setUploadRequiresLogin(false);
        setUploadProgress(null);
        setUploading(true);

        try {
            const { data } = await api.post(`/items/${itemId}/images`, formData, {
                withCredentials: true,
                onUploadProgress: (event) => {
                    if (event.total) {
                        setUploadProgress(Math.round((event.loaded / event.total) * 100));
                    }
                }
            });

            if (!data?.success) {
                throw new Error(data?.message || "The images could not be uploaded.");
            }

            setUploadProgress(100);
            setComplete(true);
            toast.success(data.message || "Your report and images were submitted.");
        } catch (requestError) {
            const message = requestError.response?.data?.message || requestError.message || "The images could not be uploaded.";
            setUploadError(message);
            setUploadRequiresLogin(requestError.response?.status === 401);
            console.error("Unable to upload report images:", requestError);
            toast.error(message);
        } finally {
            setUploading(false);
        }
    };

    const submitReport = async (formValues) => {
        if (createdItemId) {
            await uploadImages(createdItemId, formValues.images);
            return;
        }

        setCreationError("");
        try {
            const { data } = await api.post("/items", {
                title: formValues.title,
                description: formValues.description,
                type: formValues.type,
                category: formValues.category,
                location: formValues.location,
                date_occurred: formValues.date_occurred
            }, { withCredentials: true });

            const itemId = data?.item?.id;
            if (!data?.success || !Number.isInteger(itemId) || itemId < 1) {
                setCreationUncertain(true);
                throw new Error(data?.message || "The report was created, but its confirmation was incomplete.");
            }

            setCreatedItemId(itemId);
            setCreatedMessage(data.message);
            if (formValues.images.length === 0) {
                setComplete(true);
                toast.success(data.message);
                return;
            }

            await uploadImages(itemId, formValues.images);
        } catch (requestError) {
            const serverErrors = requestError.response?.data?.errors;
            if (Array.isArray(serverErrors)) {
                serverErrors.forEach(({ field, message }) => {
                    if (reportFields.has(field)) setError(field, { type: "server", message });
                });
            }

            if (!requestError.response) setCreationUncertain(true);
            const message = requestError.response?.data?.message || requestError.message || "Your report could not be created.";
            setCreationError(message);
            console.error("Unable to create FindIt report:", requestError);
            toast.error(message);
        }
    };

    const resetReport = () => {
        reset();
        setActiveStep(0);
        setCreatedItemId(null);
        setCreatedMessage("");
        setCreationError("");
        setCreationUncertain(false);
        setUploadError("");
        setUploadRequiresLogin(false);
        setUploadProgress(null);
        setComplete(false);
    };

    return (
        <div className="min-h-[70vh] bg-gradient-to-b from-[#F8F7FF] via-white to-[#FDFCFF] pb-20">
            <section className="border-b border-brand-100/70 bg-white/80 py-10 sm:py-14">
                <PageContainer>
                    <div className="mx-auto max-w-3xl text-center">
                        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                            <Sparkles aria-hidden="true" size={23} />
                        </span>
                        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Your community can help</p>
                        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">
                            Report a lost or found item
                        </h1>
                        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                            Share the details you remember. A clear report can help a belonging find its way back.
                        </p>
                    </div>
                </PageContainer>
            </section>

            <PageContainer className="pt-8 sm:pt-10">
                <div className="mx-auto grid max-w-6xl gap-7 lg:grid-cols-[minmax(0,1fr)_290px] lg:gap-9">
                    <section className="min-w-0 rounded-[28px] border border-brand-100/80 bg-white p-5 shadow-sm sm:p-8">
                        {complete ? (
                            <motion.div
                                animate={{ opacity: 1, y: 0 }}
                                className="py-5 text-center sm:py-10"
                                initial={{ opacity: 0, y: 12 }}
                                transition={{ duration: 0.4 }}
                            >
                                <span className="mx-auto grid size-16 place-items-center rounded-[22px] bg-[#DFF7F1] text-[#087E69]">
                                    <CheckCircle2 aria-hidden="true" size={34} />
                                </span>
                                <h2 className="mt-5 font-display text-2xl font-bold text-ink-950 sm:text-3xl">Your report is in good hands.</h2>
                                <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-ink-600">
                                    Your report is awaiting approval. It will appear in Browse Items after it has been approved.
                                </p>
                                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                                    <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-5 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition hover:-translate-y-0.5" to="/items">
                                        Browse approved items
                                        <ArrowRight aria-hidden="true" size={16} />
                                    </Link>
                                    <button
                                        className="min-h-11 rounded-full border border-brand-200 bg-white px-5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                                        onClick={resetReport}
                                        type="button"
                                    >
                                        Report another item
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <>
                                <ReportProgress activeStep={activeStep} />

                                {creationUncertain && (
                                    <div className="mb-6 rounded-2xl border border-[#FFD68A] bg-[#FFF9E8] p-4 text-sm leading-6 text-[#805300]" role="alert">
                                        <p className="font-semibold">We couldn’t confirm whether your report was saved.</p>
                                        <p className="mt-1">To help avoid a duplicate report, this form is paused. Please verify your report before submitting it again.</p>
                                    </div>
                                )}

                                {creationError && !creationUncertain && (
                                    <div className="mb-6 rounded-2xl border border-[#FFD7CE] bg-[#FFF5F2] p-4 text-sm leading-6 text-[#A53F2D]" role="alert">
                                        <p className="font-semibold">{creationError}</p>
                                        {creationError.toLowerCase().includes("authentication") && (
                                            <Link className="mt-1 inline-flex font-semibold underline underline-offset-2" rel="noreferrer" target="_blank" to="/login">
                                                Sign in to submit your report
                                            </Link>
                                        )}
                                    </div>
                                )}

                                {createdItemId && uploadError && (
                                    <div className="mb-6 rounded-2xl border border-[#FFD7CE] bg-[#FFF5F2] p-4 text-sm leading-6 text-[#A53F2D]" role="alert">
                                        <p className="font-semibold">Your report was created, but the photos weren’t uploaded.</p>
                                        <p className="mt-1">{uploadError} Retry the photo upload below; your report won’t be created again.</p>
                                        {uploadRequiresLogin && (
                                            <Link className="mt-1 inline-flex font-semibold underline underline-offset-2" rel="noreferrer" target="_blank" to="/login">
                                                Sign in, then return to finish adding photos
                                            </Link>
                                        )}
                                    </div>
                                )}

                                {uploading && (
                                    <div aria-live="polite" className="mb-6 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                                        <div className="flex items-center justify-between gap-3 text-sm font-semibold text-brand-800">
                                            <span className="inline-flex items-center gap-2">
                                                <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                                                Uploading your photos…
                                            </span>
                                            {uploadProgress !== null && <span>{uploadProgress}%</span>}
                                        </div>
                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-100">
                                            <motion.div
                                                animate={{ width: `${uploadProgress ?? 28}%` }}
                                                className={`h-full rounded-full bg-gradient-to-r from-brand-600 to-[#18B89A] ${uploadProgress === null ? "animate-pulse" : ""}`}
                                            />
                                        </div>
                                    </div>
                                )}

                                <form noValidate onSubmit={handleSubmit(submitReport)}>
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            animate={{ opacity: 1, x: 0 }}
                                            className="min-h-[300px]"
                                            exit={{ opacity: 0, x: -12 }}
                                            initial={{ opacity: 0, x: 12 }}
                                            key={activeStep}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {activeStep === 0 && (
                                                <section aria-labelledby="report-details-title">
                                                    <div className="mb-5">
                                                        <h2 className="font-display text-xl font-bold text-ink-950" id="report-details-title">Tell us about the item</h2>
                                                        <p className="mt-1 text-sm text-ink-600">Include recognizable details, but keep private identifying information out of the public description.</p>
                                                    </div>
                                                    <div className="grid gap-5">
                                                        <Input
                                                            autoComplete="off"
                                                            error={errors.title?.message}
                                                            id="report-title"
                                                            label="Item title"
                                                            maxLength={150}
                                                            placeholder="e.g. Navy blue backpack"
                                                            {...register("title")}
                                                        />

                                                        <div className="grid gap-2">
                                                            <label className="text-sm font-semibold text-ink-800" htmlFor="report-description">Description</label>
                                                            <textarea
                                                                aria-describedby={errors.description ? "report-description-error" : undefined}
                                                                aria-invalid={Boolean(errors.description)}
                                                                className={`min-h-32 w-full resize-y rounded-2xl border bg-white px-4 py-3 text-sm leading-6 text-ink-950 outline-none transition placeholder:text-ink-400 focus:ring-4 ${
                                                                    errors.description
                                                                        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                                                                        : "border-brand-100 focus:border-brand-400 focus:ring-brand-100"
                                                                }`}
                                                                id="report-description"
                                                                placeholder="Color, brand, unique marks, or anything else that could help identify it"
                                                                {...register("description")}
                                                            />
                                                            {errors.description && (
                                                                <p className="text-xs font-medium text-rose-600" id="report-description-error">
                                                                    {errors.description.message}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <fieldset>
                                                            <legend className="mb-2 text-sm font-semibold text-ink-800">Was it lost or found?</legend>
                                                            <div className="grid gap-3 sm:grid-cols-2">
                                                                {[
                                                                    { value: "lost", title: "I lost this", note: "Help me find my item", className: "peer-checked:border-[#FFB5A4] peer-checked:bg-[#FFF5F2] peer-checked:text-[#C84E37]" },
                                                                    { value: "found", title: "I found this", note: "Help me find its owner", className: "peer-checked:border-[#80D8C6] peer-checked:bg-[#EFFBF8] peer-checked:text-[#087E69]" }
                                                                ].map(({ value, title, note, className }) => (
                                                                    <label className="cursor-pointer" key={value}>
                                                                        <input className="peer sr-only" type="radio" value={value} {...register("type")} />
                                                                        <span className={`flex min-h-[76px] items-center gap-3 rounded-2xl border border-brand-100 bg-white px-4 transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand-400 ${className}`}>
                                                                            <span className={`grid size-10 place-items-center rounded-xl ${value === "lost" ? "bg-[#FFF0E8]" : "bg-[#DFF7F1]"}`}>
                                                                                <Package aria-hidden="true" size={19} />
                                                                            </span>
                                                                            <span>
                                                                                <span className="block text-sm font-semibold">{title}</span>
                                                                                <span className="mt-0.5 block text-xs text-ink-600">{note}</span>
                                                                            </span>
                                                                        </span>
                                                                    </label>
                                                                ))}
                                                            </div>
                                                            {errors.type && <p className="mt-2 text-xs font-medium text-rose-600">{errors.type.message}</p>}
                                                        </fieldset>

                                                        <Input
                                                            autoComplete="off"
                                                            error={errors.category?.message}
                                                            id="report-category"
                                                            label="Category"
                                                            maxLength={100}
                                                            placeholder="e.g. Electronics, bags, keys"
                                                            {...register("category")}
                                                        />
                                                    </div>
                                                </section>
                                            )}

                                            {activeStep === 1 && (
                                                <section aria-labelledby="report-place-title">
                                                    <div className="mb-5">
                                                        <h2 className="font-display text-xl font-bold text-ink-950" id="report-place-title">Where and when?</h2>
                                                        <p className="mt-1 text-sm text-ink-600">A nearby place and approximate date can help someone recognize the report.</p>
                                                    </div>
                                                    <div className="grid gap-5">
                                                        <Input
                                                            autoComplete="off"
                                                            error={errors.location?.message}
                                                            id="report-location"
                                                            label="Location"
                                                            maxLength={255}
                                                            placeholder="e.g. North library, main entrance"
                                                            {...register("location")}
                                                        />
                                                        <Input
                                                            error={errors.date_occurred?.message}
                                                            id="report-date"
                                                            label="Date occurred"
                                                            type="date"
                                                            {...register("date_occurred")}
                                                        />
                                                        <div className="rounded-2xl bg-[#F8F7FF] p-4 text-sm leading-6 text-ink-600">
                                                            <span className="inline-flex items-center gap-2 font-semibold text-ink-800">
                                                                <MapPin aria-hidden="true" className="text-brand-600" size={16} />
                                                                A helpful location is specific
                                                            </span>
                                                            <p className="mt-1">Try a building, room, transit stop, or other nearby landmark.</p>
                                                        </div>
                                                    </div>
                                                </section>
                                            )}

                                            {activeStep === 2 && (
                                                <section aria-labelledby="report-images-title">
                                                    <div className="mb-5">
                                                        <h2 className="font-display text-xl font-bold text-ink-950" id="report-images-title">Add a photo, if you have one</h2>
                                                        <p className="mt-1 text-sm text-ink-600">Images make reports easier to recognize. You can continue without photos.</p>
                                                    </div>
                                                    <Controller
                                                        control={control}
                                                        name="images"
                                                        render={({ field }) => (
                                                            <ImageDropzone
                                                                error={errors.images?.message}
                                                                files={field.value}
                                                                onChange={field.onChange}
                                                                disabled={uploading || complete || creationUncertain}
                                                            />
                                                        )}
                                                    />
                                                    {createdItemId && !complete && (
                                                        <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 text-sm leading-6 text-ink-600">
                                                            <p className="font-semibold text-ink-800">Report #{createdItemId} has already been created.</p>
                                                            <p>Retrying will only upload the selected photos, not create another report.</p>
                                                        </div>
                                                    )}
                                                    <div className="mt-6 rounded-2xl border border-brand-100 bg-white p-4">
                                                        <div className="flex items-start gap-3">
                                                            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#FFF3D6] text-[#A36A00]">
                                                                <ShieldCheck aria-hidden="true" size={18} />
                                                            </span>
                                                            <p className="text-xs leading-5 text-ink-600">
                                                                Photos are uploaded securely to the FindIt image service and linked to your report. Never include sensitive personal information in an image.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </section>
                                            )}
                                        </motion.div>
                                    </AnimatePresence>

                                    {activeStep === 2 && (
                                        <div className="mt-6 rounded-2xl border border-brand-100 bg-[#FDFCFF] p-4">
                                            <div className="flex items-start gap-3">
                                                <ClipboardCheck aria-hidden="true" className="mt-0.5 shrink-0 text-brand-600" size={19} />
                                                <div className="min-w-0">
                                                    <p className="font-display text-sm font-semibold text-ink-950">Quick review</p>
                                                    <p className="mt-1 truncate text-sm text-ink-600">
                                                        {values.title || "Your item"} · {values.type ? `${values.type} report` : "report"} · {values.category || "category"}
                                                    </p>
                                                    <p className="mt-1 truncate text-xs text-ink-400">{values.location || "Location"} · {values.date_occurred || "Date"}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-brand-100 pt-5 sm:flex-row">
                                        {activeStep > 0 && (
                                            <button
                                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-brand-200 bg-white px-5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-50"
                                                disabled={isSubmitting || Boolean(createdItemId) || creationUncertain}
                                                onClick={() => setActiveStep((current) => Math.max(current - 1, 0))}
                                                type="button"
                                            >
                                                <ArrowLeft aria-hidden="true" size={16} />
                                                Back
                                            </button>
                                        )}
                                        <div className="sm:ml-auto">
                                            {activeStep < steps.length - 1 ? (
                                                <button
                                                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-6 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition hover:-translate-y-0.5 disabled:opacity-50 sm:w-auto"
                                                    disabled={creationUncertain}
                                                    key={`continue-${activeStep}`}
                                                    onClick={goToNextStep}
                                                    type="button"
                                                >
                                                    Continue
                                                    <ArrowRight aria-hidden="true" size={16} />
                                                </button>
                                            ) : (
                                                <button
                                                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-6 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
                                                    disabled={isSubmitting || creationUncertain || complete}
                                                    type="submit"
                                                >
                                                    {isSubmitting || uploading ? (
                                                        <>
                                                            <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
                                                            {createdItemId ? "Uploading photos…" : "Submitting report…"}
                                                        </>
                                                    ) : (
                                                        <>
                                                            {createdItemId ? "Retry image upload" : "Submit report"}
                                                            <ArrowRight aria-hidden="true" size={16} />
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </form>
                            </>
                        )}
                    </section>

                    <aside className="grid content-start gap-4">
                        <div className="rounded-[26px] bg-gradient-to-br from-brand-700 via-brand-600 to-[#8B6EF0] p-6 text-white shadow-lg shadow-brand-900/10">
                            <span className="grid size-11 place-items-center rounded-2xl bg-white/15">
                                <Sparkles aria-hidden="true" size={21} />
                            </span>
                            <h2 className="mt-5 font-display text-xl font-bold">Every detail helps</h2>
                            <p className="mt-2 text-sm leading-6 text-white/75">
                                Clear descriptions and a useful location can turn a report into a familiar face—or a familiar belonging.
                            </p>
                        </div>
                        <div className="rounded-[26px] border border-brand-100 bg-white p-6">
                            <h2 className="font-display text-lg font-semibold text-ink-950">What happens next?</h2>
                            <ol className="mt-4 grid gap-4">
                                {[
                                    ["Your report is saved", "It starts in review and isn’t public right away."],
                                    ["The community can browse", "Once approved, it can appear with other reports."],
                                    ["A connection is made", "Useful details help people recognize a possible match."]
                                ].map(([title, description], index) => (
                                    <li className="flex gap-3" key={title}>
                                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">{index + 1}</span>
                                        <span>
                                            <span className="block text-sm font-semibold text-ink-800">{title}</span>
                                            <span className="mt-0.5 block text-xs leading-5 text-ink-600">{description}</span>
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </aside>
                </div>
            </PageContainer>
        </div>
    );
}

export default ReportItemPage;
