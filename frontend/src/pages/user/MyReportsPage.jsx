import { z } from "zod";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowDownUp,
    CircleAlert,
    FileSearch,
    LoaderCircle,
    Pencil,
    Plus,
    Search,
    Trash2,
    X
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ReportEditorModal from "../../components/dashboard/ReportEditorModal.jsx";
import StatusBadge from "../../components/dashboard/StatusBadge.jsx";
import { myItemsQueryKey, useMyItems } from "../../hooks/useDashboardData.js";
import api from "../../services/api.js";

const itemSchema = z.object({
    title: z.string().trim().min(1).max(150),
    description: z.string().trim().min(1),
    type: z.enum(["lost", "found"]),
    category: z.string().trim().min(1).max(100),
    location: z.string().trim().min(1).max(255),
    date_occurred: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
});

function formatDate(value) {
    if (!value) return "—";
    const dateValue = String(value).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return "—";
    const [year, month, day] = dateValue.split("-").map(Number);
    const date = new Date(year, month - 1, day, 12);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function ReportActions({ item, onEdit, onDelete, busy }) {
    return (
        <div className="flex items-center gap-1">
            <button
                aria-label={`Edit ${item.title}`}
                className="grid size-9 place-items-center rounded-xl text-ink-400 transition hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50"
                disabled={busy}
                onClick={() => onEdit(item)}
                type="button"
            >
                <Pencil aria-hidden="true" size={16} />
            </button>
            <button
                aria-label={`Delete ${item.title}`}
                className="grid size-9 place-items-center rounded-xl text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                disabled={busy}
                onClick={() => onDelete(item)}
                type="button"
            >
                <Trash2 aria-hidden="true" size={16} />
            </button>
        </div>
    );
}

function ReportCard({ item, onEdit, onDelete, busy }) {
    return (
        <article className="rounded-2xl border border-brand-100/80 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-950">{item.title}</p>
                    <p className="mt-1 text-xs text-ink-500">{item.category} · {item.location}</p>
                </div>
                <StatusBadge status={item.status} />
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-brand-50 pt-3">
                <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${item.type === "found" ? "bg-[#E7F7F1] text-[#087E69]" : "bg-[#FFF0E8] text-[#B85238]"}`}>
                        {item.type}
                    </span>
                    <span className="text-xs text-ink-400">{formatDate(item.date_occurred)}</span>
                </div>
                <ReportActions busy={busy} item={item} onDelete={onDelete} onEdit={onEdit} />
            </div>
        </article>
    );
}

function MyReportsPage() {
    const { data: reports = [], error, isError, isPending, refetch } = useMyItems();
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchTerm, setSearchTerm] = useState("");
    const [editingItem, setEditingItem] = useState(null);
    const [deletingItem, setDeletingItem] = useState(null);
    const [busyItemId, setBusyItemId] = useState(null);
    const queryClient = useQueryClient();
    const typeFilter = searchParams.get("type") || "all";
    const statusFilter = searchParams.get("status") || "all";
    const categoryFilter = searchParams.get("category") || "all";

    const categories = useMemo(
        () => [...new Set(reports.map((item) => item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
        [reports]
    );
    const filteredReports = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();
        return reports.filter((item) => {
            const matchesSearch = !search || [item.title, item.description, item.location, item.category]
                .some((value) => String(value || "").toLowerCase().includes(search));
            const matchesType = typeFilter === "all" || item.type === typeFilter;
            const matchesStatus = statusFilter === "all" || item.status === statusFilter;
            const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
            return matchesSearch && matchesType && matchesStatus && matchesCategory;
        });
    }, [categoryFilter, reports, searchTerm, statusFilter, typeFilter]);

    const updateFilter = (key, value) => {
        const nextParams = new URLSearchParams(searchParams);
        if (value === "all") nextParams.delete(key);
        else nextParams.set(key, value);
        setSearchParams(nextParams, { replace: true });
    };

    const clearFilters = () => {
        setSearchTerm("");
        setSearchParams({}, { replace: true });
    };

    const saveReport = async (itemId, values) => {
        const parsedValues = itemSchema.parse(values);
        setBusyItemId(itemId);
        try {
            const { data } = await api.put(`/items/${itemId}`, parsedValues, { withCredentials: true });
            if (!data?.success || !data.item) {
                throw new Error(data?.message || "The report could not be updated.");
            }

            queryClient.setQueryData(myItemsQueryKey, (items = []) => (
                items.map((item) => item.id === itemId ? data.item : item)
            ));
            toast.success(data.message || "Your report was updated and is awaiting approval.");
        } catch (requestError) {
            console.error("Unable to update FindIt report:", requestError);
            throw requestError;
        } finally {
            setBusyItemId(null);
        }
    };

    const deleteReport = async () => {
        if (!deletingItem) return;

        const itemId = deletingItem.id;
        setBusyItemId(itemId);
        try {
            const { data } = await api.delete(`/items/${itemId}`, { withCredentials: true });
            if (!data?.success) {
                throw new Error(data?.message || "The report could not be deleted.");
            }

            queryClient.setQueryData(myItemsQueryKey, (items = []) => items.filter((item) => item.id !== itemId));
            toast.success(data.message || "Your report was deleted.");
            setDeletingItem(null);
        } catch (requestError) {
            console.error("Unable to delete FindIt report:", requestError);
            toast.error(requestError.response?.data?.message || requestError.message || "Your report couldn’t be deleted.");
        } finally {
            setBusyItemId(null);
        }
    };

    const activeFilters = Boolean(searchTerm || typeFilter !== "all" || statusFilter !== "all" || categoryFilter !== "all");

    return (
        <div className="grid gap-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600">Your FindIt account</p>
                    <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink-950">My reports</h1>
                    <p className="mt-2 text-sm text-ink-500">Track, update, and manage the items you’ve reported.</p>
                </div>
                <Button as={Link} to="/report-item">
                    <Plus aria-hidden="true" size={17} />
                    New report
                </Button>
            </header>

            <section aria-label="Search and filter reports" className="rounded-[26px] border border-brand-100/80 bg-white p-4 shadow-sm sm:p-5">
                <div className="grid gap-3 lg:grid-cols-[minmax(220px,1.3fr)_repeat(3,minmax(130px,0.65fr))_auto]">
                    <label className="relative block">
                        <span className="sr-only">Search my reports</span>
                        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={17} />
                        <input
                            className="min-h-11 w-full rounded-2xl border border-brand-100 bg-[#FDFCFF] pl-11 pr-4 text-sm outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                            onChange={(event) => setSearchTerm(event.target.value)}
                            placeholder="Search title, place, category…"
                            type="search"
                            value={searchTerm}
                        />
                    </label>
                    <label className="grid gap-1 text-[11px] font-semibold text-ink-500">
                        <span>Type</span>
                        <select className="min-h-11 rounded-2xl border border-brand-100 bg-white px-3 text-sm text-ink-800 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100" onChange={(event) => updateFilter("type", event.target.value)} value={typeFilter}>
                            <option value="all">All types</option>
                            <option value="lost">Lost</option>
                            <option value="found">Found</option>
                        </select>
                    </label>
                    <label className="grid gap-1 text-[11px] font-semibold text-ink-500">
                        <span>Status</span>
                        <select className="min-h-11 rounded-2xl border border-brand-100 bg-white px-3 text-sm text-ink-800 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100" onChange={(event) => updateFilter("status", event.target.value)} value={statusFilter}>
                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="returned">Returned</option>
                        </select>
                    </label>
                    <label className="grid gap-1 text-[11px] font-semibold text-ink-500">
                        <span>Category</span>
                        <select className="min-h-11 rounded-2xl border border-brand-100 bg-white px-3 text-sm text-ink-800 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100" onChange={(event) => updateFilter("category", event.target.value)} value={categoryFilter}>
                            <option value="all">All categories</option>
                            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                        </select>
                    </label>
                    <button
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-semibold text-ink-500 transition hover:bg-brand-50 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={!activeFilters}
                        onClick={clearFilters}
                        type="button"
                    >
                        <X aria-hidden="true" size={15} />
                        Clear
                    </button>
                </div>
            </section>

            <section className="overflow-hidden rounded-[26px] border border-brand-100/80 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-brand-50 px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="font-display text-lg font-bold text-ink-950">All item reports</h2>
                        {!isPending && !isError && (
                            <p className="mt-1 text-xs text-ink-400">
                                Showing {filteredReports.length} of {reports.length} reports
                            </p>
                        )}
                    </div>
                    <span className="hidden items-center gap-1.5 text-xs font-medium text-ink-400 sm:inline-flex">
                        <ArrowDownUp aria-hidden="true" size={14} />
                        Newest first
                    </span>
                </div>

                {isPending ? (
                    <div className="p-5">
                        <Skeleton className="h-14 rounded-xl" count={5} />
                    </div>
                ) : isError ? (
                    <div className="px-5 py-12 text-center">
                        <CircleAlert aria-hidden="true" className="mx-auto text-rose-500" size={26} />
                        <h3 className="mt-3 font-semibold text-ink-900">We couldn’t load your reports</h3>
                        <p className="mt-1 text-sm text-ink-500">{error.message || "Please try again."}</p>
                        <button className="mt-4 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white" onClick={() => refetch()} type="button">Try again</button>
                    </div>
                ) : filteredReports.length === 0 ? (
                    <div className="px-5 py-14 text-center">
                        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                            <FileSearch aria-hidden="true" size={22} />
                        </span>
                        <h3 className="mt-3 font-display text-lg font-bold text-ink-950">
                            {reports.length ? "No reports match those filters" : "You haven’t submitted a report yet"}
                        </h3>
                        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-ink-500">
                            {reports.length ? "Try changing your search or clearing the filters." : "Create your first report and let the community help."}
                        </p>
                        {reports.length ? (
                            <button className="mt-4 text-sm font-bold text-brand-700" onClick={clearFilters} type="button">Clear all filters</button>
                        ) : (
                            <Button as={Link} className="mt-5" to="/report-item"><Plus aria-hidden="true" size={16} />Create a report</Button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid gap-3 p-4 md:hidden">
                            {filteredReports.map((item, index) => (
                                <motion.div
                                    animate={{ opacity: 1, y: 0 }}
                                    initial={{ opacity: 0, y: 8 }}
                                    key={item.id}
                                    transition={{ delay: Math.min(index * 0.025, 0.2) }}
                                >
                                    <ReportCard busy={busyItemId === item.id} item={item} onDelete={setDeletingItem} onEdit={setEditingItem} />
                                </motion.div>
                            ))}
                        </div>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-[760px] border-collapse text-left">
                                <thead>
                                    <tr className="bg-[#FBFAFF] text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                                        <th className="px-6 py-3.5">Item</th>
                                        <th className="px-4 py-3.5">Type</th>
                                        <th className="px-4 py-3.5">Date</th>
                                        <th className="px-4 py-3.5">Status</th>
                                        <th className="px-4 py-3.5">Location</th>
                                        <th className="px-4 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-brand-50">
                                    <AnimatePresence initial={false}>
                                        {filteredReports.map((item) => (
                                            <motion.tr
                                                animate={{ opacity: 1 }}
                                                className="transition hover:bg-[#FDFCFF]"
                                                exit={{ opacity: 0 }}
                                                key={item.id}
                                                layout
                                            >
                                                <td className="px-6 py-4">
                                                    <p className="max-w-[230px] truncate text-sm font-bold text-ink-900">{item.title}</p>
                                                    <p className="mt-1 text-xs text-ink-400">{item.category}</p>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${item.type === "found" ? "bg-[#E7F7F1] text-[#087E69]" : "bg-[#FFF0E8] text-[#B85238]"}`}>{item.type}</span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-500">{formatDate(item.date_occurred)}</td>
                                                <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
                                                <td className="max-w-[170px] truncate px-4 py-4 text-xs text-ink-500">{item.location}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="inline-flex">
                                                        <ReportActions busy={busyItemId === item.id} item={item} onDelete={setDeletingItem} onEdit={setEditingItem} />
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>

            <ReportEditorModal item={editingItem} onClose={() => setEditingItem(null)} onSave={saveReport} />
            <Modal
                className="max-w-md"
                onClose={() => busyItemId !== deletingItem?.id && setDeletingItem(null)}
                open={Boolean(deletingItem)}
                title="Delete this report?"
            >
                <p className="-mt-2 text-sm leading-6 text-ink-500">
                    {deletingItem ? `“${deletingItem.title}” will be permanently removed from your reports.` : ""}
                </p>
                <div className="mt-6 flex justify-end gap-3">
                    <Button disabled={busyItemId === deletingItem?.id} onClick={() => setDeletingItem(null)} variant="secondary">Keep report</Button>
                    <Button
                        className="bg-rose-600 shadow-rose-600/20 hover:bg-rose-700"
                        disabled={busyItemId === deletingItem?.id}
                        onClick={deleteReport}
                    >
                        {busyItemId === deletingItem?.id ? (
                            <>
                                <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                                Deleting…
                            </>
                        ) : (
                            <>
                                <Trash2 aria-hidden="true" size={16} />
                                Delete report
                            </>
                        )}
                    </Button>
                </div>
            </Modal>
        </div>
    );
}

export default MyReportsPage;
