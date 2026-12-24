import { motion } from "framer-motion";
import {
    ArrowRight,
    CheckCircle2,
    Clock3,
    FileText,
    PackageCheck,
    PackageSearch,
    ShieldAlert,
    Sparkles
} from "lucide-react";
import dayjs from "dayjs";
import { Link } from "react-router-dom";
import Skeleton from "../../components/common/Skeleton.jsx";
import StatusBadge from "../../components/dashboard/StatusBadge.jsx";
import useAuth from "../../hooks/useAuth.js";
import { useMyItems } from "../../hooks/useDashboardData.js";

const statisticCards = [
    { key: "total", label: "Total reports", icon: FileText, color: "bg-brand-50 text-brand-700", query: "" },
    { key: "lost", label: "Lost reports", icon: PackageSearch, color: "bg-[#FFF0E8] text-[#C65A3F]", query: "type=lost" },
    { key: "found", label: "Found reports", icon: PackageCheck, color: "bg-[#DFF7EE] text-[#087E69]", query: "type=found" },
    { key: "pending", label: "Pending", icon: Clock3, color: "bg-[#FFF6DF] text-[#9A6A00]", query: "status=pending" },
    { key: "approved", label: "Approved", icon: CheckCircle2, color: "bg-[#EAF7F2] text-[#12836D]", query: "status=approved" },
    { key: "rejected", label: "Rejected", icon: ShieldAlert, color: "bg-[#FFF0F0] text-[#C34252]", query: "status=rejected" },
    { key: "returned", label: "Returned", icon: Sparkles, color: "bg-[#F1EDFF] text-[#674DD6]", query: "status=returned" }
];

function getStatistics(items) {
    return {
        total: items.length,
        lost: items.filter((item) => item.type === "lost").length,
        found: items.filter((item) => item.type === "found").length,
        pending: items.filter((item) => item.status === "pending").length,
        approved: items.filter((item) => item.status === "approved").length,
        rejected: items.filter((item) => item.status === "rejected").length,
        returned: items.filter((item) => item.status === "returned").length
    };
}

function DashboardPage() {
    const { user } = useAuth();
    const { data: reports = [], error, isError, isPending, refetch } = useMyItems();
    const stats = getStatistics(reports);
    const recentReports = reports.slice(0, 4);
    const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

    return (
        <div className="grid gap-6 lg:gap-8">
            <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#292052] via-[#4736A3] to-[#765BE8] p-6 text-white shadow-[0_24px_70px_-38px_rgba(54,39,132,0.65)] sm:p-8 lg:p-9">
                <div aria-hidden="true" className="absolute -right-12 -top-20 size-64 rounded-full border-[34px] border-white/5" />
                <div aria-hidden="true" className="absolute bottom-[-100px] right-28 size-52 rounded-full bg-[#A78BFA]/20 blur-2xl" />
                <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/85">
                            <Sparkles aria-hidden="true" size={14} />
                            Your FindIt space
                        </span>
                        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                            Good to see you, {firstName}.
                        </h1>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
                            Keep an eye on your reports and the little steps bringing belongings back home.
                        </p>
                    </div>
                    <Link className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50" to="/my-reports">
                        View my reports
                        <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                </div>
            </section>

            {isError ? (
                <section className="rounded-[26px] border border-rose-100 bg-white p-6 text-center">
                    <h2 className="font-display text-lg font-bold text-ink-950">Your reports didn’t load</h2>
                    <p className="mt-2 text-sm text-ink-600">{error.message || "Check your connection and try again."}</p>
                    <button
                        className="mt-4 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                        onClick={() => refetch()}
                        type="button"
                    >
                        Try again
                    </button>
                </section>
            ) : (
                <section aria-label="Report statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {isPending ? (
                        Array.from({ length: 7 }, (_, index) => (
                            <Skeleton className="h-32 rounded-[24px]" key={index} />
                        ))
                    ) : statisticCards.map(({ color, icon: Icon, key, label, query }, index) => {
                        const to = query ? `/my-reports?${query}` : "/my-reports";
                        return (
                            <Link className="group min-w-0" key={key} to={to}>
                                <motion.div
                                    animate={{ opacity: 1, y: 0 }}
                                    className="h-full rounded-[24px] border border-brand-100/70 bg-white p-4 shadow-[0_12px_42px_-32px_rgba(47,35,111,0.35)] transition-colors group-hover:border-brand-200 group-hover:bg-white sm:p-5"
                                    initial={{ opacity: 0, y: 10 }}
                                    transition={{ delay: index * 0.035, duration: 0.25 }}
                                    whileHover={{ y: -3 }}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <span className={`grid size-10 place-items-center rounded-2xl ${color}`}>
                                            <Icon aria-hidden="true" size={18} />
                                        </span>
                                        <ArrowRight aria-hidden="true" className="mt-1 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" size={15} />
                                    </div>
                                    <p className="mt-4 font-display text-2xl font-bold tracking-tight text-ink-950 sm:text-3xl">{stats[key]}</p>
                                    <p className="mt-1 truncate text-xs font-semibold text-ink-500 sm:text-sm">{label}</p>
                                </motion.div>
                            </Link>
                        );
                    })}
                </section>
            )}

            <section className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
                <div className="min-w-0 rounded-[26px] border border-brand-100/80 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600">Your latest updates</p>
                            <h2 className="mt-1 font-display text-xl font-bold text-ink-950">Recent activity</h2>
                        </div>
                        <Link className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-800" to="/my-reports">
                            All reports
                            <ArrowRight aria-hidden="true" size={14} />
                        </Link>
                    </div>
                    {isPending ? (
                        <div className="mt-5 grid gap-3">
                            <Skeleton className="h-16 rounded-2xl" count={3} />
                        </div>
                    ) : recentReports.length ? (
                        <ul className="mt-5 divide-y divide-brand-50">
                            {recentReports.map((item) => (
                                <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0" key={item.id}>
                                    <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${item.type === "found" ? "bg-[#DFF7EE] text-[#087E69]" : "bg-[#FFF0E8] text-[#C65A3F]"}`}>
                                        {item.type === "found" ? <PackageCheck aria-hidden="true" size={18} /> : <PackageSearch aria-hidden="true" size={18} />}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-bold text-ink-900">{item.title}</p>
                                        <p className="mt-1 text-xs text-ink-400">
                                            {item.type === "found" ? "Found" : "Lost"} report
                                            {item.created_at && ` · ${dayjs(item.created_at).format("MMM D, YYYY")}`}
                                        </p>
                                    </div>
                                    <StatusBadge status={item.status} />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="mt-5 rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 px-4 py-8 text-center">
                            <FileText aria-hidden="true" className="mx-auto text-brand-500" size={23} />
                            <p className="mt-2 text-sm font-semibold text-ink-800">No activity just yet</p>
                            <p className="mt-1 text-xs text-ink-500">Your item reports will show up here.</p>
                        </div>
                    )}
                </div>

                <div className="rounded-[26px] border border-brand-100/80 bg-white p-5 shadow-sm sm:p-6">
                    <span className="grid size-11 place-items-center rounded-2xl bg-[#FFF6DF] text-[#A36B00]">
                        <Sparkles aria-hidden="true" size={20} />
                    </span>
                    <h2 className="mt-4 font-display text-xl font-bold text-ink-950">Small details make a big difference</h2>
                    <p className="mt-2 text-sm leading-6 text-ink-500">
                        Add a clear description and the place it was last seen to help your community recognize an item.
                    </p>
                    <Link className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:gap-3" to="/report-item">
                        Create a report
                        <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default DashboardPage;
