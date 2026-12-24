import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowUpRight,
    LogOut,
    Menu,
    PackagePlus,
    X
} from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import Skeleton from "../components/common/Skeleton.jsx";
import BrandLogo from "../components/layout/BrandLogo.jsx";
import PageContainer from "../components/layout/PageContainer.jsx";
import useAuth from "../hooks/useAuth.js";
import {
    currentUserQueryKey,
    myItemsQueryKey,
    useCurrentUser
} from "../hooks/useDashboardData.js";
import api from "../services/api.js";
import { cn } from "../utils/cn.js";

function DashboardLayout({ navigation = [] }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { clearUser, setUser } = useAuth();
    const profileQuery = useCurrentUser();
    const user = profileQuery.data;

    useEffect(() => {
        if (user) setUser(user);
    }, [setUser, user]);

    useEffect(() => {
        if (profileQuery.error?.response?.status === 401) {
            clearUser();
            navigate("/login", {
                replace: true,
                state: {
                    from: {
                        pathname: location.pathname,
                        search: location.search,
                        hash: location.hash
                    }
                }
            });
        }
    }, [clearUser, location.hash, location.pathname, location.search, navigate, profileQuery.error]);

    const signOut = async () => {
        setSigningOut(true);
        try {
            const { data } = await api.post("/auth/logout", {}, { withCredentials: true });
            if (!data?.success) {
                throw new Error(data?.message || "You couldn’t be signed out.");
            }

            clearUser();
            queryClient.removeQueries({ queryKey: currentUserQueryKey });
            queryClient.removeQueries({ queryKey: myItemsQueryKey });
            toast.success(data.message || "You’ve signed out.");
            navigate("/", { replace: true });
        } catch (error) {
            console.error("Unable to sign out of FindIt:", error);
            toast.error(error.response?.data?.message || error.message || "You couldn’t be signed out. Please try again.");
        } finally {
            setSigningOut(false);
        }
    };

    if (profileQuery.isPending) {
        return (
            <div className="min-h-screen bg-surface">
                <PageContainer className="grid min-h-screen items-center py-10 md:grid-cols-[220px_1fr] md:gap-10">
                    <Skeleton className="hidden h-[420px] rounded-[28px] md:block" />
                    <div className="grid gap-5">
                        <Skeleton className="h-24 rounded-[28px]" />
                        <Skeleton className="h-36 rounded-[28px]" />
                        <Skeleton className="h-64 rounded-[28px]" />
                    </div>
                </PageContainer>
            </div>
        );
    }

    if (profileQuery.error) {
        if (profileQuery.error.response?.status === 401) return null;

        return (
            <main className="grid min-h-screen place-items-center bg-surface p-5">
                <section className="w-full max-w-lg rounded-[28px] border border-brand-100 bg-white p-7 text-center shadow-sm">
                    <h1 className="font-display text-xl font-bold text-ink-950">We couldn’t open your dashboard</h1>
                    <p className="mt-2 text-sm leading-6 text-ink-600">
                        {profileQuery.error.message || "Please check your connection and try again."}
                    </p>
                    <button
                        className="mt-5 rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                        onClick={() => profileQuery.refetch()}
                        type="button"
                    >
                        Try again
                    </button>
                </section>
            </main>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F7FF]">
            <header className="sticky top-0 z-30 border-b border-brand-100/80 bg-white/90 backdrop-blur-xl">
                <PageContainer className="flex h-[72px] items-center justify-between">
                    <BrandLogo />
                    <div className="flex items-center gap-3 sm:gap-5">
                        <Link className="hidden items-center gap-2 text-sm font-semibold text-ink-600 transition hover:text-brand-700 sm:inline-flex" to="/">
                            Back to FindIt
                            <ArrowUpRight aria-hidden="true" size={15} />
                        </Link>
                        <div className="hidden items-center gap-3 border-l border-brand-100 pl-5 sm:flex">
                            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-[#A78BFA] text-xs font-bold uppercase text-white">
                                {(user?.name || "F").split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}
                            </span>
                            <div className="max-w-40">
                                <p className="truncate text-sm font-semibold text-ink-950">{user?.name}</p>
                                <p className="truncate text-xs text-ink-400">{user?.email}</p>
                            </div>
                        </div>
                        <button
                            aria-expanded={mobileMenuOpen}
                            aria-label={mobileMenuOpen ? "Close dashboard navigation" : "Open dashboard navigation"}
                            className="grid size-10 place-items-center rounded-xl border border-brand-100 text-ink-700 transition hover:bg-brand-50 md:hidden"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                            type="button"
                        >
                            {mobileMenuOpen ? <X aria-hidden="true" size={19} /> : <Menu aria-hidden="true" size={19} />}
                        </button>
                    </div>
                </PageContainer>
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.nav
                            animate={{ opacity: 1, height: "auto" }}
                            aria-label="Dashboard navigation"
                            className="overflow-hidden border-t border-brand-100 bg-white px-5 py-3 md:hidden"
                            exit={{ opacity: 0, height: 0 }}
                            initial={{ opacity: 0, height: 0 }}
                        >
                            <div className="mx-auto grid max-w-7xl gap-1">
                                {navigation.map(({ label, to, icon: Icon }) => (
                                    <NavLink
                                        className={({ isActive }) => cn(
                                            "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold",
                                            isActive ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-brand-50"
                                        )}
                                        end={to === "/dashboard"}
                                        key={to}
                                        onClick={() => setMobileMenuOpen(false)}
                                        to={to}
                                    >
                                        <Icon aria-hidden="true" size={17} />
                                        {label}
                                    </NavLink>
                                ))}
                                <Link
                                    className="mt-1 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                                    onClick={() => setMobileMenuOpen(false)}
                                    to="/report-item"
                                >
                                    <PackagePlus aria-hidden="true" size={17} />
                                    Report an item
                                </Link>
                                <button
                                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-ink-600 hover:bg-brand-50 disabled:opacity-60"
                                    disabled={signingOut}
                                    onClick={signOut}
                                    type="button"
                                >
                                    <LogOut aria-hidden="true" size={17} />
                                    {signingOut ? "Signing out…" : "Sign out"}
                                </button>
                            </div>
                        </motion.nav>
                    )}
                </AnimatePresence>
            </header>
            <PageContainer className="grid gap-6 py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8 md:py-8 lg:gap-10">
                <aside className="hidden md:block">
                    <div className="sticky top-24 rounded-[28px] border border-brand-100/80 bg-white p-4 shadow-[0_12px_42px_-28px_rgba(47,35,111,0.28)]">
                        <div className="rounded-2xl bg-gradient-to-br from-brand-50 via-white to-[#F2EDFF] p-4">
                            <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-[#A78BFA] font-display text-sm font-bold uppercase text-white shadow-lg shadow-brand-600/20">
                                {(user?.name || "F").split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}
                            </span>
                            <p className="mt-3 truncate text-sm font-bold text-ink-950">{user?.name}</p>
                            <p className="mt-1 truncate text-xs text-ink-400">{user?.email}</p>
                        </div>
                        <p className="mb-2 mt-6 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">Workspace</p>
                        <nav aria-label="Dashboard navigation" className="grid gap-1">
                            {navigation.map(({ label, to, icon: Icon }) => (
                                <NavLink
                                    className={({ isActive }) => cn(
                                        "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition",
                                        isActive
                                            ? "bg-brand-50 text-brand-700 shadow-sm shadow-brand-100"
                                            : "text-ink-600 hover:bg-[#F9F8FF] hover:text-brand-700"
                                    )}
                                    end={to === "/dashboard"}
                                    key={to}
                                    to={to}
                                >
                                    <Icon aria-hidden="true" size={17} />
                                    {label}
                                </NavLink>
                            ))}
                        </nav>
                        <Link className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-[#8066EE] px-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:-translate-y-0.5" to="/report-item">
                            <PackagePlus aria-hidden="true" size={16} />
                            Report an item
                        </Link>
                        <button
                            className="mt-3 flex min-h-10 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-semibold text-ink-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
                            disabled={signingOut}
                            onClick={signOut}
                            type="button"
                        >
                            <LogOut aria-hidden="true" size={17} />
                            {signingOut ? "Signing out…" : "Sign out"}
                        </button>
                    </div>
                </aside>
                <motion.main
                    animate={{ opacity: 1, y: 0 }}
                    className="min-w-0"
                    initial={{ opacity: 0, y: 8 }}
                    key={location.pathname}
                    transition={{ duration: 0.25 }}
                >
                    <Outlet />
                </motion.main>
            </PageContainer>
        </div>
    );
}

export default DashboardLayout;
