import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Backpack,
    Check,
    ChevronDown,
    Compass,
    HeartHandshake,
    Headphones,
    KeyRound,
    MapPin,
    Search,
    ShieldCheck,
    Smartphone,
    Sparkles,
    Wallet
} from "lucide-react";
import Button from "../../components/common/Button.jsx";
import PageContainer from "../../components/layout/PageContainer.jsx";
import api from "../../services/api.js";

const categories = [
    { name: "Electronics", count: "Phones, earbuds & more", Icon: Smartphone, tone: "bg-[#EAE7FF] text-brand-700" },
    { name: "Bags", count: "Backpacks, purses & luggage", Icon: Backpack, tone: "bg-[#FFF0E8] text-[#D95D45]" },
    { name: "Wallets", count: "Cards, cash & holders", Icon: Wallet, tone: "bg-[#FFF3D6] text-[#A36A00]" },
    { name: "Keys", count: "Keychains & access cards", Icon: KeyRound, tone: "bg-[#DFF7F1] text-[#07866F]" },
    { name: "Accessories", count: "Headphones, glasses & more", Icon: Headphones, tone: "bg-[#F0E9FF] text-[#7454CC]" }
];

const reportPhotos = [
    {
        words: ["phone", "mobile", "tablet", "laptop", "electronic"],
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=720&q=85",
        Icon: Smartphone
    },
    {
        words: ["bag", "backpack", "purse", "luggage"],
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=720&q=85",
        Icon: Backpack
    },
    {
        words: ["wallet", "purse", "card"],
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=720&q=85",
        Icon: Wallet
    },
    {
        words: ["key", "keys"],
        image: "https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=720&q=85",
        Icon: KeyRound
    },
    {
        words: ["headphone", "earbud", "accessor", "watch", "glasses"],
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=720&q=85",
        Icon: Headphones
    }
];

const steps = [
    {
        number: "01",
        title: "Tell us what’s missing",
        description: "Share a few details about your lost item, or report something you’ve found.",
        Icon: Search,
        tone: "bg-[#EAE7FF] text-brand-700"
    },
    {
        number: "02",
        title: "Search your community",
        description: "Browse approved reports and use the details to spot a possible match.",
        Icon: Compass,
        tone: "bg-[#FFF0E8] text-[#D95D45]"
    },
    {
        number: "03",
        title: "Bring it back together",
        description: "Connect with the right person and make a good day out of a tough one.",
        Icon: HeartHandshake,
        tone: "bg-[#DFF7F1] text-[#07866F]"
    }
];

const benefits = [
    {
        title: "Made for real communities",
        description: "A simpler way for neighbors, campuses, and local teams to help each other.",
        Icon: HeartHandshake
    },
    {
        title: "Clear, useful details",
        description: "Search by item, category, or location to narrow down what you’re looking for.",
        Icon: Search
    },
    {
        title: "A more thoughtful process",
        description: "Public listings are reviewed before they appear in the community browse list.",
        Icon: ShieldCheck
    }
];

function getReportPhoto(item, index) {
    const text = `${item.title || ""} ${item.category || ""}`.toLowerCase();
    const match = reportPhotos.find(({ words }) => words.some((word) => text.includes(word)));
    return match || reportPhotos[index % reportPhotos.length];
}

function ReportImage({ item, index }) {
    const { image, Icon } = getReportPhoto(item, index);
    const [failed, setFailed] = useState(false);

    return (
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#EAE7FF] via-white to-[#FFF0E8]">
            {!failed ? (
                <img
                    alt={`Illustrative ${item.category || "belongings"} photo`}
                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={() => setFailed(true)}
                    src={image}
                />
            ) : (
                <div className="grid size-full place-items-center bg-gradient-to-br from-[#EAE7FF] to-[#DFF7F1]">
                    <span className="grid size-20 place-items-center rounded-[28px] bg-white/80 text-brand-600 shadow-lg">
                        <Icon aria-hidden="true" size={38} strokeWidth={1.5} />
                    </span>
                </div>
            )}
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold capitalize text-brand-700 shadow-sm backdrop-blur">
                {item.type || "report"}
            </span>
            <span className="absolute bottom-3 right-3 rounded-full bg-ink-950/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
                Illustrative photo
            </span>
        </div>
    );
}

function ReportCard({ item, index }) {
    const date = item.date_occurred
        ? new Date(`${item.date_occurred}T00:00:00`).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric"
        })
        : null;

    return (
        <motion.article
            className="group overflow-hidden rounded-[26px] border border-brand-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: index * 0.07 }}
        >
            <ReportImage index={index} item={item} />
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-semibold text-ink-950">{item.title}</h3>
                        <p className="mt-1 text-sm text-ink-600">{item.category}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${item.type === "found" ? "bg-[#DFF7F1] text-[#07866F]" : "bg-[#FFF0E8] text-[#C84E37]"}`}>
                        {item.type === "found" ? "Found" : "Lost"}
                    </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-600">
                    {item.location && (
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin aria-hidden="true" size={14} />
                            <span className="max-w-[180px] truncate">{item.location}</span>
                        </span>
                    )}
                    {date && <span>{date}</span>}
                </div>
            </div>
        </motion.article>
    );
}

function WelcomePage() {
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(null);
    const [publicTotal, setPublicTotal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchValue, setSearchValue] = useState("");
    const [filters, setFilters] = useState({ search: "", category: "", type: "" });
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const params = { page: 1, limit: 4 };

        if (filters.search) params.search = filters.search;
        if (filters.category) params.category = filters.category;
        if (filters.type) params.type = filters.type;

        api.get("/items", { params, signal: controller.signal })
            .then(({ data }) => {
                if (!data?.success || !Array.isArray(data.items)) {
                    throw new Error("The item reports response was incomplete.");
                }

                setItems(data.items);
                setTotal(Number.isFinite(data.pagination?.total) ? data.pagination.total : null);
                if (!filters.search && !filters.category && !filters.type) {
                    setPublicTotal(Number.isFinite(data.pagination?.total) ? data.pagination.total : null);
                }
            })
            .catch((requestError) => {
                if (controller.signal.aborted) return;
                console.error("Unable to load public item reports:", requestError);
                setItems([]);
                setTotal(null);
                setError("We couldn’t load community reports right now. Please try again.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [filters, retry]);

    const handleSearch = (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");
        setFilters((current) => ({ ...current, search: searchValue.trim() }));
        document.getElementById("recent-items")?.scrollIntoView({ behavior: "smooth" });
    };

    const chooseCategory = (category) => {
        setLoading(true);
        setError("");
        setFilters((current) => ({
            ...current,
            category: current.category === category ? "" : category
        }));
        document.getElementById("recent-items")?.scrollIntoView({ behavior: "smooth" });
    };

    const browseFoundItems = () => {
        setLoading(true);
        setError("");
        setSearchValue("");
        setFilters({ search: "", category: "", type: "found" });
    };

    return (
        <>
            <section className="relative isolate overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
                <div className="pointer-events-none absolute -left-44 top-0 -z-10 size-[520px] rounded-full bg-brand-200/35 blur-3xl" />
                <div className="pointer-events-none absolute -right-52 top-10 -z-10 size-[580px] rounded-full bg-[#E9DEFF]/70 blur-3xl" />
                <PageContainer className="grid items-center gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-8">
                    <motion.div
                        animate={{ opacity: 1, y: 0 }}
                        initial={{ opacity: 0, y: 20 }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                    >
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/85 px-4 py-2 text-xs font-semibold tracking-wide text-brand-700 shadow-sm">
                            <Sparkles aria-hidden="true" size={14} />
                            Lost something? Let’s bring it home.
                        </div>
                        <h1 className="max-w-2xl font-display text-5xl font-bold leading-[1.02] tracking-[-0.06em] text-ink-950 sm:text-6xl lg:text-[4.5rem]">
                            Lost something?
                            <span className="mt-2 block bg-gradient-to-r from-brand-600 via-[#8066EE] to-[#A78BFA] bg-clip-text text-transparent">
                                Let’s bring it home.
                            </span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-7 text-ink-600 sm:text-lg sm:leading-8">
                            FindIt brings people and misplaced belongings closer together, one thoughtful community report at a time.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Button as="a" className="bg-gradient-to-r from-brand-600 to-[#8066EE] shadow-brand-600/25 hover:from-brand-700 hover:to-[#7056DC]" href="#get-started" size="lg">
                                Report Lost Item
                                <ArrowRight aria-hidden="true" size={18} />
                            </Button>
                            <Button as="a" className="border-0 bg-gradient-to-r from-[#FF795D] to-[#FFC857] text-ink-950 shadow-lg shadow-[#FF795D]/20 hover:from-[#F6674E] hover:to-[#F2A72F]" href="#recent-items" onClick={browseFoundItems} size="lg">
                                Browse Found Items
                                <Search aria-hidden="true" size={17} />
                            </Button>
                        </div>
                        <div className="mt-8 flex items-center gap-3 text-sm text-ink-600">
                            <span className="grid size-9 place-items-center rounded-full bg-[#DFF7F1] text-[#07866F]">
                                <ShieldCheck aria-hidden="true" size={18} />
                            </span>
                            A helpful community, one found item at a time.
                        </div>
                    </motion.div>

                    <motion.div
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative mx-auto w-full max-w-[570px]"
                        initial={{ opacity: 0, scale: 0.96 }}
                        transition={{ delay: 0.12, duration: 0.65, ease: "easeOut" }}
                    >
                        <div className="relative">
                            <img
                                alt="Illustration of everyday belongings ready to find their way home"
                                className="relative z-10 w-full drop-shadow-[0_32px_36px_rgba(54,39,120,0.12)]"
                                onError={(event) => {
                                    event.currentTarget.src = "/findit.svg";
                                }}
                                src="/findit-hero.svg"
                            />
                            <motion.div
                                animate={{ y: [0, -9, 0], rotate: [-2, 1, -2] }}
                                className="absolute left-[8%] top-[12%] z-20 grid size-14 place-items-center rounded-2xl border border-white bg-white/90 text-[#D95D45] shadow-xl shadow-ink-950/10 backdrop-blur sm:size-[68px]"
                                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Wallet aria-hidden="true" size={28} />
                            </motion.div>
                            <motion.div
                                animate={{ y: [0, 8, 0], rotate: [2, -1, 2] }}
                                className="absolute right-[8%] top-[22%] z-20 grid size-14 place-items-center rounded-2xl border border-white bg-white/90 text-brand-600 shadow-xl shadow-ink-950/10 backdrop-blur sm:size-[68px]"
                                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Smartphone aria-hidden="true" size={28} />
                            </motion.div>
                            <motion.div
                                animate={{ y: [0, -7, 0], rotate: [-3, 1, -3] }}
                                className="absolute bottom-[18%] left-[1%] z-20 grid size-14 place-items-center rounded-2xl border border-white bg-white/90 text-[#07866F] shadow-xl shadow-ink-950/10 backdrop-blur sm:size-[68px]"
                                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <KeyRound aria-hidden="true" size={27} />
                            </motion.div>
                            <motion.div
                                animate={{ y: [0, 9, 0], rotate: [2, -2, 2] }}
                                className="absolute bottom-[12%] right-[4%] z-20 grid size-14 place-items-center rounded-2xl border border-white bg-white/90 text-[#7454CC] shadow-xl shadow-ink-950/10 backdrop-blur sm:size-[68px]"
                                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Headphones aria-hidden="true" size={27} />
                            </motion.div>
                            <div className="absolute -bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-brand-100 bg-white px-4 py-2 text-xs font-medium text-ink-600 shadow-lg shadow-brand-900/10">
                                <span className="size-2 rounded-full bg-[#18B89A]" />
                                Good things find their way back
                            </div>
                        </div>
                    </motion.div>
                </PageContainer>
            </section>

            <section aria-label="Search community reports" className="relative z-20 -mt-2 pb-10 sm:-mt-5 sm:pb-14">
                <PageContainer>
                    <form
                        className="mx-auto flex max-w-4xl flex-col gap-3 rounded-[26px] border border-brand-100 bg-white p-3 shadow-[0_20px_60px_rgba(53,42,128,0.10)] sm:flex-row sm:items-center sm:rounded-full sm:p-2 sm:pl-6"
                        onSubmit={handleSearch}
                    >
                        <Search aria-hidden="true" className="hidden shrink-0 text-brand-500 sm:block" size={21} />
                        <label className="sr-only" htmlFor="item-search">Search for a lost or found item</label>
                        <input
                            className="min-h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-sm text-ink-950 outline-none placeholder:text-ink-400 focus:ring-0 sm:px-0"
                            id="item-search"
                            onChange={(event) => setSearchValue(event.target.value)}
                            placeholder="Try “blue backpack” or “near the library”"
                            type="search"
                            value={searchValue}
                        />
                        <div className="hidden h-8 w-px bg-brand-100 sm:block" />
                        <label className="sr-only" htmlFor="item-type">Filter by report type</label>
                        <div className="relative">
                            <select
                                className="min-h-12 w-full appearance-none rounded-full border-0 bg-[#F8F7FF] px-4 pr-10 text-sm text-ink-600 outline-none focus:ring-2 focus:ring-brand-300 sm:min-w-32 sm:bg-transparent"
                                id="item-type"
                                onChange={(event) => {
                                    setLoading(true);
                                    setError("");
                                    setFilters((current) => ({ ...current, type: event.target.value }));
                                }}
                                value={filters.type}
                            >
                                <option value="">Lost or found</option>
                                <option value="lost">Lost items</option>
                                <option value="found">Found items</option>
                            </select>
                            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-400" size={15} />
                        </div>
                        <div className="hidden h-8 w-px bg-brand-100 sm:block" />
                        <label className="sr-only" htmlFor="item-category">Filter by category</label>
                        <div className="relative">
                            <select
                                className="min-h-12 w-full appearance-none rounded-full border-0 bg-[#F8F7FF] px-4 pr-10 text-sm text-ink-600 outline-none focus:ring-2 focus:ring-brand-300 sm:min-w-40 sm:bg-transparent"
                                id="item-category"
                                onChange={(event) => {
                                    setLoading(true);
                                    setError("");
                                    setFilters((current) => ({ ...current, category: event.target.value }));
                                }}
                                value={filters.category}
                            >
                                <option value="">All categories</option>
                                {categories.map(({ name }) => <option key={name} value={name}>{name}</option>)}
                            </select>
                            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-400" size={15} />
                        </div>
                        <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-6 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0" type="submit">
                            Search reports
                            <ArrowRight aria-hidden="true" size={16} />
                        </button>
                    </form>
                </PageContainer>
            </section>

            <section className="py-16 sm:py-20" id="recent-items">
                <PageContainer>
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Community finds</p>
                            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">Recently reported</h2>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-ink-600 sm:text-base">
                                Browse the latest approved reports from people in your community.
                            </p>
                        </div>
                        {filters.category && (
                            <button
                                className="inline-flex items-center gap-2 self-start rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 sm:self-auto"
                                onClick={() => {
                                    setLoading(true);
                                    setError("");
                                    setFilters((current) => ({ ...current, category: "" }));
                                }}
                                type="button"
                            >
                                {filters.category}
                                <span aria-hidden="true">×</span>
                                <span className="sr-only">Clear category filter</span>
                            </button>
                        )}
                    </div>
                    {loading ? (
                        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading reports">
                            {[0, 1, 2, 3].map((index) => (
                                <div className="overflow-hidden rounded-[26px] border border-brand-100 bg-white" key={index}>
                                    <div className="aspect-[4/3] animate-pulse bg-brand-50" />
                                    <div className="space-y-3 p-5">
                                        <div className="h-5 w-3/4 animate-pulse rounded bg-brand-50" />
                                        <div className="h-4 w-1/2 animate-pulse rounded bg-brand-50" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="mt-9 rounded-3xl border border-[#FFD7CE] bg-[#FFF5F2] px-6 py-10 text-center">
                            <p className="font-semibold text-ink-950">{error}</p>
                            <button
                                className="mt-4 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50"
                                onClick={() => {
                                    setLoading(true);
                                    setError("");
                                    setRetry((current) => current + 1);
                                }}
                                type="button"
                            >
                                Try again
                            </button>
                        </div>
                    ) : items.length ? (
                        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {items.map((item, index) => <ReportCard index={index} item={item} key={item.id} />)}
                        </div>
                    ) : (
                        <div className="mt-9 rounded-3xl border border-dashed border-brand-200 bg-white/70 px-6 py-12 text-center">
                            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                                <Search aria-hidden="true" size={24} />
                            </span>
                            <h3 className="mt-4 font-display text-xl font-semibold text-ink-950">No reports to show just yet</h3>
                            <p className="mt-2 text-sm text-ink-600">
                                {filters.search || filters.category ? "Try a different search or category." : "Check back soon for new community reports."}
                            </p>
                        </div>
                    )}
                    {!loading && !error && total > items.length && (
                        <div className="mt-8 text-center">
                            <a className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50" href="#item-search">
                                Search all {total.toLocaleString()} reports
                                <ArrowRight aria-hidden="true" size={16} />
                            </a>
                        </div>
                    )}
                </PageContainer>
            </section>

            <section className="border-y border-brand-100/70 bg-white py-16 sm:py-20" id="categories">
                <PageContainer>
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">A place for the little things</p>
                        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">What are you looking for?</h2>
                        <p className="mt-3 text-sm leading-6 text-ink-600 sm:text-base">Start with a category. The right item might be closer than you think.</p>
                    </div>
                    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {categories.map(({ name, count, Icon, tone }, index) => (
                            <motion.button
                                className="group rounded-[24px] border border-brand-100/80 bg-[#FDFCFF] p-5 text-left transition hover:border-brand-200 hover:bg-white hover:shadow-xl hover:shadow-brand-900/5"
                                key={name}
                                onClick={() => chooseCategory(name)}
                                type="button"
                                whileHover={{ y: -5 }}
                                whileTap={{ scale: 0.98 }}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.35, delay: index * 0.05 }}
                            >
                                <span className={`grid size-12 place-items-center rounded-2xl ${tone}`}>
                                    <Icon aria-hidden="true" size={22} />
                                </span>
                                <h3 className="mt-5 font-display text-lg font-semibold text-ink-950">{name}</h3>
                                <p className="mt-1 text-xs leading-5 text-ink-600">{count}</p>
                                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                                    Browse reports
                                    <ArrowUpRight aria-hidden="true" className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" size={14} />
                                </span>
                            </motion.button>
                        ))}
                    </div>
                </PageContainer>
            </section>

            <section className="py-16 sm:py-24" id="how-it-works">
                <PageContainer>
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Easy as one, two, found</p>
                        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">A little help goes a long way.</h2>
                        <p className="mt-3 text-sm leading-6 text-ink-600 sm:text-base">A clear, community-first path from “I’ve lost it” to “I’ve got it back.”</p>
                    </div>
                    <div className="mt-11 grid gap-5 md:grid-cols-3">
                        {steps.map(({ number, title, description, Icon, tone }, index) => (
                            <motion.article
                                className="rounded-[28px] border border-brand-100/80 bg-white p-7 shadow-sm transition hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/5"
                                key={number}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{ delay: index * 0.08, duration: 0.4 }}
                            >
                                <div className="flex items-center justify-between">
                                    <span className={`grid size-12 place-items-center rounded-2xl ${tone}`}><Icon aria-hidden="true" size={21} /></span>
                                    <span className="font-display text-sm font-semibold tracking-widest text-brand-300">{number}</span>
                                </div>
                                <h3 className="mt-7 font-display text-xl font-semibold text-ink-950">{title}</h3>
                                <p className="mt-3 text-sm leading-6 text-ink-600">{description}</p>
                            </motion.article>
                        ))}
                    </div>
                </PageContainer>
            </section>

            <section className="border-y border-brand-100/70 bg-white py-16 sm:py-20" id="why-findit">
                <PageContainer className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Why FindIt</p>
                        <h2 className="mt-3 max-w-lg font-display text-3xl font-bold leading-tight tracking-tight text-ink-950 sm:text-4xl">
                            Finding your things should feel a little less overwhelming.
                        </h2>
                        <p className="mt-4 max-w-lg text-sm leading-7 text-ink-600 sm:text-base">
                            We make the important details easier to share and easier to search, so your community can spend less time guessing and more time helping.
                        </p>
                        <a className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 transition hover:text-brand-800" href="#recent-items">
                            Explore recent reports
                            <ArrowRight aria-hidden="true" size={16} />
                        </a>
                    </div>
                    <div className="grid gap-3">
                        {benefits.map(({ title, description, Icon }, index) => (
                            <motion.div
                                className="flex gap-4 rounded-2xl border border-brand-100/80 bg-[#FDFCFF] p-5 sm:p-6"
                                key={title}
                                initial={{ opacity: 0, x: 16 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 0.3 }}
                                transition={{ delay: index * 0.07, duration: 0.35 }}
                            >
                                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon aria-hidden="true" size={20} /></span>
                                <span>
                                    <span className="block font-display font-semibold text-ink-950">{title}</span>
                                    <span className="mt-1 block text-sm leading-6 text-ink-600">{description}</span>
                                </span>
                                <Check aria-hidden="true" className="ml-auto mt-1 hidden shrink-0 text-[#18B89A] sm:block" size={18} />
                            </motion.div>
                        ))}
                    </div>
                </PageContainer>
            </section>

            <section className="py-16 sm:py-20">
                <PageContainer>
                    <div className="relative overflow-hidden rounded-[34px] bg-ink-950 px-7 py-10 text-white sm:px-12 sm:py-14">
                        <div className="absolute -right-28 -top-32 size-96 rounded-full bg-brand-600/35 blur-3xl" />
                        <div className="absolute -bottom-40 left-1/3 size-80 rounded-full bg-[#18B89A]/20 blur-3xl" />
                        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9BCFF]">A community making a difference</p>
                                <h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                                    {publicTotal === null ? "Every report matters." : `${publicTotal.toLocaleString()} approved reports.`}
                                </h2>
                                <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
                                    {publicTotal === null
                                        ? "Real community reports, reviewed before they’re shared."
                                        : "The live total of approved community item reports, ready to help someone find their way home."}
                                </p>
                            </div>
                            <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 backdrop-blur">
                                <div className="flex items-center gap-3">
                                    <span className="grid size-11 place-items-center rounded-2xl bg-[#18B89A]/20 text-[#72E0C6]"><ShieldCheck aria-hidden="true" size={22} /></span>
                                    <span>
                                        <span className="block text-sm font-semibold">Reviewed reports</span>
                                        <span className="mt-0.5 block text-xs text-white/60">Approved items from the API</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </PageContainer>
            </section>

            <section className="pb-20 sm:pb-24" id="get-started">
                <PageContainer>
                    <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-br from-[#6750E8] via-[#7058E7] to-[#8B6EF0] px-7 py-12 text-center text-white sm:px-12 sm:py-16">
                        <div className="pointer-events-none absolute -left-20 -top-28 size-72 rounded-full border border-white/10" />
                        <div className="pointer-events-none absolute -right-16 -bottom-36 size-80 rounded-full border border-white/10" />
                        <motion.div
                            className="relative mx-auto max-w-2xl"
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.35 }}
                            transition={{ duration: 0.45 }}
                        >
                            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-white/15"><Sparkles aria-hidden="true" size={23} /></span>
                            <h2 className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-4xl">Let’s get your things back where they belong.</h2>
                            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
                                Start with a search or share a report with your community. Every useful detail brings someone closer.
                            </p>
                            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                                <Button as="a" className="bg-white text-brand-700 shadow-lg hover:bg-[#F3F0FF]" href="#recent-items" size="lg">
                                    Browse community reports
                                    <ArrowRight aria-hidden="true" size={18} />
                                </Button>
                                <a className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-white/35 px-6 text-sm font-semibold text-white transition hover:bg-white/10" href="#how-it-works">
                                    How it works
                                    <ArrowDown aria-hidden="true" size={16} />
                                </a>
                            </div>
                        </motion.div>
                    </div>
                </PageContainer>
            </section>
        </>
    );
}

export default WelcomePage;
