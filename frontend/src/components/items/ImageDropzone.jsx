import { useEffect, useRef, useState } from "react";
import { FileImage, Trash2, UploadCloud } from "lucide-react";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 3;
const acceptedMimeTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const acceptedExtensions = new Set(["jpg", "jpeg", "png", "webp"]);

function ImageDropzone({ disabled = false, error, files, onChange }) {
    const inputRef = useRef(null);
    const entriesRef = useRef([]);
    const [entries, setEntries] = useState([]);
    const [dragging, setDragging] = useState(false);
    const [fileError, setFileError] = useState("");

    useEffect(() => () => {
        entriesRef.current.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl));
    }, []);

    const updateEntries = (nextEntries) => {
        entriesRef.current = nextEntries;
        setEntries(nextEntries);
        onChange(nextEntries.map(({ file }) => file));
    };

    const addFiles = (fileList) => {
        if (disabled) return;

        const incomingFiles = Array.from(fileList || []);
        const nextEntries = [...entries];
        const errors = [];

        incomingFiles.forEach((file) => {
            const extension = file.name.split(".").pop()?.toLowerCase();
            const signature = `${file.name}:${file.size}:${file.lastModified}`;
            const duplicate = nextEntries.some((entry) => entry.signature === signature);

            if (!acceptedExtensions.has(extension) || !acceptedMimeTypes.has(file.type.toLowerCase())) {
                errors.push(`${file.name}: choose a JPG, JPEG, PNG, or WEBP image.`);
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                errors.push(`${file.name}: images must be 5 MB or smaller.`);
                return;
            }

            if (duplicate) return;
            if (nextEntries.length >= MAX_FILES) {
                errors.push("You can add up to 3 images.");
                return;
            }

            nextEntries.push({
                file,
                id: signature,
                previewUrl: URL.createObjectURL(file),
                signature
            });
        });

        if (nextEntries.length !== entries.length) updateEntries(nextEntries);
        setFileError(errors[0] || "");
    };

    const removeFile = (entry) => {
        if (disabled) return;
        URL.revokeObjectURL(entry.previewUrl);
        updateEntries(entries.filter(({ id }) => id !== entry.id));
        setFileError("");
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setDragging(false);
        addFiles(event.dataTransfer.files);
    };

    const handleKeyDown = (event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
        }
    };

    const validationMessage = fileError || error;

    return (
        <div>
            <div
                aria-disabled={disabled}
                className={`rounded-[24px] border-2 border-dashed px-5 py-8 text-center transition sm:px-8 ${
                    dragging
                        ? "border-brand-500 bg-brand-50"
                        : "border-brand-200 bg-[#FDFCFF] hover:border-brand-300 hover:bg-brand-50/50"
                } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                onClick={(event) => {
                    if (event.target === event.currentTarget || event.target.closest("p, span")) {
                        if (!disabled) inputRef.current?.click();
                    }
                }}
                onDragEnter={(event) => {
                    event.preventDefault();
                    if (!disabled) setDragging(true);
                }}
                onDragLeave={(event) => {
                    event.preventDefault();
                    if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                onKeyDown={handleKeyDown}
                role="button"
                tabIndex={disabled ? -1 : 0}
            >
                <input
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/jpg,image/png,image/webp"
                    aria-label="Choose item photos"
                    className="sr-only"
                    disabled={disabled}
                    multiple
                    onChange={(event) => {
                        addFiles(event.target.files);
                        event.target.value = "";
                    }}
                    ref={inputRef}
                    type="file"
                />
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                    <UploadCloud aria-hidden="true" size={26} />
                </span>
                <p className="mt-4 font-display text-base font-semibold text-ink-950">
                    Drop your images here
                </p>
                <p className="mt-1 text-sm text-ink-600">
                    or <span className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2">browse files</span>
                </p>
                <p className="mt-3 text-xs text-ink-400">
                    JPG, JPEG, PNG or WEBP · Up to 5 MB each · 3 images max
                </p>
            </div>

            {validationMessage && (
                <p className="mt-3 text-sm font-medium text-rose-600" role="alert">
                    {validationMessage}
                </p>
            )}

            {entries.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {entries.map((entry) => (
                        <article className="group relative overflow-hidden rounded-2xl border border-brand-100 bg-white" key={entry.id}>
                            <img
                                alt={`Preview of ${entry.file.name}`}
                                className="aspect-square w-full object-cover"
                                src={entry.previewUrl}
                            />
                            <div className="flex items-center justify-between gap-2 p-2.5">
                                <span className="min-w-0">
                                    <span className="block truncate text-xs font-semibold text-ink-800">{entry.file.name}</span>
                                    <span className="mt-0.5 block text-[11px] text-ink-400">{(entry.file.size / (1024 * 1024)).toFixed(2)} MB</span>
                                </span>
                                <button
                                    aria-label={`Remove ${entry.file.name}`}
                                    className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                                    disabled={disabled}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        removeFile(entry);
                                    }}
                                    type="button"
                                >
                                    <Trash2 aria-hidden="true" size={15} />
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {entries.length === 0 && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-400">
                    <FileImage aria-hidden="true" size={14} />
                    Photos help your community recognize the item. Adding them is optional.
                </p>
            )}

            {files.length !== entries.length && (
                <p className="mt-2 text-xs text-rose-600" role="alert">
                    Please reselect your images before submitting.
                </p>
            )}
        </div>
    );
}

export default ImageDropzone;
