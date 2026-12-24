import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    ChevronDown,
    Filter,
    MapPin,
    Search,
    SlidersHorizontal,
    X
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ItemCard from "../../components/items/ItemCard.jsx";
import PageContainer from "../../components/layout/PageContainer.jsx";
import api from "../../services/api.js";

const ITEMS_PER_PAGE = 12;
const EMPTY_FILTERS = { type: "", category: "", location: "" };

function FilterFields({ categories, idPrefix, onChange, values }) {
    const categoryOptions = [...new Set([...categories, values.category].filter(Boolean))].sort((a, b) => a.localeCompare(b));

    return (
        <div className="grid gap-5">
            <fieldset>
                <legend className="mb-2 text-sm font-semibold text-ink-800">Report type</legend>
                <div className="grid grid-cols-3 gap-2">
                    {[
                        ["", "All"],
                        ["lost", "Lost"],
                        ["found", "Found"]
                    ].map(([value, label]) => (
                        <button
                            aria-pressed={values.type === value}
                            className={`min-h-10 rounded-xl border px-3 text-sm font-semibold transition ${
                                values.type === value
                                    ? value === "found"
                                        ? "border-[#18B89A] bg-[#DFF7F1] text-[#087E69]"
                                        : value === "lost"
                                            ? "border-[#FFB5A4] bg-[#FFF0E8] text-[#C84E37]"
                                            : "border-brand-300 bg-brand-50 text-brand-700"
                                    : "border-brand-100 bg-white text-ink-600 hover:border-brand-200 hover:bg-brand-50"
                            }`}
                            key={value || "all"}
                            onClick={() => onChange("type", value)}
                            type="button"
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </fieldset>

            <div className="grid gap-2">
                <label className="text-sm font-semibold text-ink-800" htmlFor={`${idPrefix}-category`}>Category</label>
                <div className="relative">
                    <select
                        className="min-h-12 w-full appearance-none rounded-2xl border border-brand-100 bg-white px-4 pr-10 text-sm text-ink-700 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                        id={`${idPrefix}-category`}
                        onChange={(event) => onChange("category", event.target.value)}
                        value={values.category}
                    >
                        <option value="">All categories</option>
                        {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
                </div>
                {!categories.length && (
                    <p className="text-xs leading-5 text-ink-400">Categories appear here as approved reports are loaded.</p>
                )}
            </div>

            <div className="grid gap-2">
                <label className="text-sm font-semibold text-ink-800" htmlFor={`${idPrefix}-location`}>Location</label>
                <div className="relative">
                    <MapPin aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
                    <input
                        autoComplete="off"
                        className="min-h-12 w-full rounded-2xl border border-brand-100 bg-white pl-11 pr-4 text-sm text-ink-950 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                        id={`${idPrefix}-location`}
                        maxLength={255}
                        onChange={(event) => onChange("location", event.target.value)}
                        placeholder="City, campus, or place"
                        type="text"
                        value={values.location}
                    />
                </div>
            </div>
        </div>
    );
}

function ItemCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-[26px] border border-brand-100 bg-white" aria-hidden="true">
            <div className="aspect-[4/3] animate-pulse bg-gradient-to-br from-brand-50 to-[#FFF0E8]" />
            <div className="grid gap-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-brand-50" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-brand-50" />
                <div className="mt-2 h-12 w-full animate-pulse rounded bg-brand-50" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-brand-50" />
            </div>
        </div>
    );
}

function ItemsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialType = ["lost", "found"].includes(searchParams.get("type")) ? searchParams.get("type") : "";
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filters, setFilters] = useState({ ...EMPTY_FILTERS, type: initialType });
    const [draftFilters, setDraftFilters] = useState({ ...EMPTY_FILTERS, type: initialType });
    const [searchValue, setSearchValue] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ page: 1, limit: ITEMS_PER_PAGE, total: 0, totalPages: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const [filtersOpen, setFiltersOpen] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        const params = { page, limit: ITEMS_PER_PAGE };

        if (searchTerm) params.search = searchTerm;
        if (filters.type) params.type = filters.type;
        if (filters.category) params.category = filters.category;
        if (filters.location.trim()) params.location = filters.location.trim();

        api.get("/items", { params, signal: controller.signal })
            .then(({ data }) => {
                if (
                    !data?.success
                    || !Array.isArray(data.items)
                    || !Number.isInteger(data.pagination?.total)
                    || !Number.isInteger(data.pagination?.totalPages)
                ) {
                    throw new Error("The approved item reports response was incomplete.");
                }

                setItems(data.items);
                setPagination(data.pagination);
                setCategories((current) => [
                    ...new Set([
                        ...current,
                        ...data.items.map((item) => item.category).filter((category) => typeof category === "string" && category.trim())
                    ])
                ].sort((a, b) => a.localeCompare(b)));
            })
            .catch((requestError) => {
                if (controller.signal.aborted) return;
                console.error("Unable to load approved FindIt reports:", requestError);
                setItems([]);
                setError(requestError.response?.data?.message || "We couldn’t load item reports. Please try again.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [filters, page, retry, searchTerm]);

    const setDraftFilter = (key, value) => {
        setDraftFilters((current) => ({ ...current, [key]: value }));
    };

    const startLoading = () => {
        setLoading(true);
        setError("");
    };

    const syncUrl = (nextFilters, nextSearch) => {
        const params = {};
        if (nextFilters.type) params.type = nextFilters.type;
        if (nextSearch) params.search = nextSearch;
        setSearchParams(params, { replace: true });
    };

    const applyFilters = (event) => {
        event.preventDefault();
        const nextFilters = { ...draftFilters, location: draftFilters.location.trim() };
        const filtersUnchanged = Object.keys(EMPTY_FILTERS).every((key) => filters[key] === nextFilters[key]);

        if (filtersUnchanged && page === 1) {
            setFiltersOpen(false);
            return;
        }

        startLoading();
        setFilters(nextFilters);
        setDraftFilters(nextFilters);
        setPage(1);
        syncUrl(nextFilters, searchTerm);
        setFiltersOpen(false);
    };

    const handleSearch = (event) => {
        event.preventDefault();
        const nextSearch = searchValue.trim();
        if (nextSearch === searchTerm && page === 1) return;

        startLoading();
        setSearchTerm(nextSearch);
        setPage(1);
        syncUrl(filters, nextSearch);
    };

    const clearFilters = () => {
        startLoading();
        setFilters({ ...EMPTY_FILTERS });
        setDraftFilters({ ...EMPTY_FILTERS });
        setSearchValue("");
        setSearchTerm("");
        setPage(1);
        setSearchParams({}, { replace: true });
        setFiltersOpen(false);
    };

    const changePage = (nextPage) => {
        if (nextPage < 1 || nextPage > pagination.totalPages || nextPage === page) return;
        startLoading();
        setPage(nextPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const hasFilters = Boolean(searchTerm || filters.type || filters.category || filters.location.trim());
    const filterCount = [filters.type, filters.category, filters.location.trim()].filter(Boolean).length;
    const firstItem = pagination.total ? (page - 1) * ITEMS_PER_PAGE + 1 : 0;
    const lastItem = Math.min(page * ITEMS_PER_PAGE, pagination.total);

    const renderFilterForm = (idPrefix) => (
        <form className="grid gap-6" onSubmit={applyFilters}>
            <FilterFields categories={categories} idPrefix={idPrefix} onChange={setDraftFilter} values={draftFilters} />
            <div className="grid grid-cols-2 gap-3">
                <button
                    className="min-h-11 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                    onClick={clearFilters}
                    type="button"
                >
                    Clear filters
                </button>
                <button className="min-h-11 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-700" type="submit">
                    Apply filters
                </button>
            </div>
        </form>
    );

    return (
        <div className="min-h-[70vh] pb-20">
            <section className="relative overflow-hidden border-b border-brand-100/70 bg-gradient-to-br from-[#F3F1FF] via-white to-[#FFF7F2] py-12 sm:py-16">
                <div className="pointer-events-none absolute -right-36 -top-32 size-[420px] rounded-full bg-[#E4DEFF]/70 blur-3xl" />
                <PageContainer className="relative">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">FindIt community board</p>
                    <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-ink-950 sm:text-5xl">
                        Every lost thing deserves a way home.
                    </h1>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-600 sm:text-base">
                        Search real, approved reports shared by your community. Your next clue could be just around the corner.
                    </p>

                    <form
                        className="mt-8 flex max-w-4xl flex-col gap-3 rounded-[26px] border border-brand-100 bg-white p-3 shadow-[0_20px_60px_rgba(53,42,128,0.10)] sm:flex-row sm:items-center sm:rounded-full sm:p-2 sm:pl-6"
                        onSubmit={handleSearch}
                    >
                        <Search aria-hidden="true" className="hidden shrink-0 text-brand-500 sm:block" size={21} />
                        <label className="sr-only" htmlFor="items-search">Search item reports</label>
                        <input
                            className="min-h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-sm text-ink-950 outline-none placeholder:text-ink-400 focus:ring-0 sm:px-0"
                            id="items-search"
                            maxLength={100}
                            onChange={(event) => setSearchValue(event.target.value)}
                            placeholder="Search a name, detail, category, or place"
                            type="search"
                            value={searchValue}
                        />
                        <div className="flex gap-2 sm:ml-auto">
                            <button
                                aria-expanded={filtersOpen}
                                aria-haspopup="dialog"
                                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-brand-100 bg-white px-4 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 lg:hidden"
                                onClick={() => {
                                    setDraftFilters(filters);
                                    setFiltersOpen(true);
                                }}
                                type="button"
                            >
                                <SlidersHorizontal aria-hidden="true" size={17} />
                                Filters{filterCount ? ` (${filterCount})` : ""}
                            </button>
                            <button className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:-translate-y-0.5 hover:shadow-xl sm:flex-none sm:px-7" type="submit">
                                Search
                                <ArrowRight aria-hidden="true" size={17} />
                            </button>
                        </div>
                    </form>
                </PageContainer>
            </section>

            <PageContainer className="py-8 sm:py-10">
                <div className="mb-6 flex items-end justify-between gap-4">
                    <div>
                        <h2 className="font-display text-2xl font-bold text-ink-950 sm:text-3xl">Browse reports</h2>
                        <p className="mt-1.5 text-sm text-ink-600">
                            {error
                                ? "Couldn’t load approved reports."
                                : loading
                                ? "Finding the latest community reports…"
                                : `Showing ${firstItem}–${lastItem} of ${pagination.total.toLocaleString()} approved reports`}
                        </p>
                    </div>
                    {hasFilters && (
                        <button
                            className="hidden items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-800 sm:inline-flex"
                            onClick={clearFilters}
                            type="button"
                        >
                            <X aria-hidden="true" size={15} />
                            Clear all
                        </button>
                    )}
                </div>

                <div className="grid items-start gap-7 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
                    <aside className="hidden rounded-[26px] border border-brand-100 bg-[#FDFCFF] p-5 lg:block">
                        <div className="mb-5 flex items-center gap-2">
                            <Filter aria-hidden="true" className="text-brand-600" size={18} />
                            <h2 className="font-display text-lg font-semibold text-ink-950">Refine your search</h2>
                        </div>
                        {renderFilterForm("desktop")}
                    </aside>

                    <section aria-label="Approved item reports" aria-live="polite">
                        {error ? (
                            <div className="rounded-3xl border border-[#FFD7CE] bg-[#FFF5F2] px-6 py-12 text-center">
                                <h3 className="font-display text-xl font-semibold text-ink-950">Reports are unavailable</h3>
                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-600">{error}</p>
                                <button
                                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
                                    onClick={() => {
                                        startLoading();
                                        setRetry((current) => current + 1);
                                    }}
                                    type="button"
                                >
                                    Try again
                                    <ArrowRight aria-hidden="true" size={16} />
                                </button>
                            </div>
                        ) : loading ? (
                            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {Array.from({ length: 6 }, (_, index) => <ItemCardSkeleton key={index} />)}
                            </div>
                        ) : items.length ? (
                            <>
                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                    {items.map((item, index) => (
                                        <motion.div
                                            initial={{ opacity: 0, y: 16 }}
                                            key={item.id}
                                            transition={{ delay: index * 0.045, duration: 0.35 }}
                                            viewport={{ once: true, amount: 0.15 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                        >
                                            <ItemCard item={item} />
                                        </motion.div>
                                    ))}
                                </div>
                                {pagination.totalPages > 1 && (
                                    <nav aria-label="Item report pages" className="mt-10 flex items-center justify-center gap-3">
                                        <button
                                            aria-label="Previous page"
                                            className="grid size-11 place-items-center rounded-full border border-brand-200 bg-white text-brand-700 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            disabled={page <= 1 || loading}
                                            onClick={() => changePage(page - 1)}
                                            type="button"
                                        >
                                            <ArrowLeft aria-hidden="true" size={17} />
                                        </button>
                                        <span aria-live="polite" className="min-w-28 text-center text-sm font-semibold text-ink-600">
                                            Page {page} of {pagination.totalPages}
                                        </span>
                                        <button
                                            aria-label="Next page"
                                            className="grid size-11 place-items-center rounded-full border border-brand-200 bg-white text-brand-700 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            disabled={page >= pagination.totalPages || loading}
                                            onClick={() => changePage(page + 1)}
                                            type="button"
                                        >
                                            <ArrowRight aria-hidden="true" size={17} />
                                        </button>
                                    </nav>
                                )}
                            </>
                        ) : (
                            <div className="rounded-[28px] border border-dashed border-brand-200 bg-white px-6 py-14 text-center">
                                <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                                    <Search aria-hidden="true" size={27} />
                                </span>
                                <h3 className="mt-5 font-display text-xl font-semibold text-ink-950">No matching reports yet</h3>
                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-600">
                                    Try another search or clear some filters to see more approved community reports.
                                </p>
                                {hasFilters && (
                                    <button
                                        className="mt-5 rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                                        onClick={clearFilters}
                                        type="button"
                                    >
                                        Clear filters
                                    </button>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            </PageContainer>

            <AnimatePresence>
                {filtersOpen && (
                    <>
                        <motion.button
                            aria-label="Close filters"
                            className="fixed inset-0 z-40 cursor-default bg-ink-950/45 backdrop-blur-[2px] lg:hidden"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setFiltersOpen(false)}
                            type="button"
                        />
                        <motion.aside
                            aria-labelledby="mobile-filters-title"
                            aria-modal="true"
                            className="fixed inset-y-0 right-0 z-50 flex w-[min(90vw,390px)] flex-col overflow-y-auto bg-[#FDFCFF] p-5 shadow-2xl sm:p-6 lg:hidden"
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            role="dialog"
                            transition={{ duration: 0.25, ease: "easeOut" }}
                        >
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Narrow it down</p>
                                    <h2 className="mt-1 font-display text-2xl font-bold text-ink-950" id="mobile-filters-title">Filters</h2>
                                </div>
                                <button
                                    aria-label="Close filters"
                                    className="grid size-10 place-items-center rounded-xl border border-brand-100 bg-white text-ink-600 transition hover:bg-brand-50"
                                    onClick={() => setFiltersOpen(false)}
                                    type="button"
                                >
                                    <X aria-hidden="true" size={18} />
                                </button>
                            </div>
                            {renderFilterForm("mobile")}
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

export default ItemsPage;
