import { Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import BrandLogo from "../components/layout/BrandLogo.jsx";
import Button from "../components/common/Button.jsx";
import PageContainer from "../components/layout/PageContainer.jsx";
import { cn } from "../utils/cn.js";

function DashboardLayout({ title = "Workspace", navigation = [], children }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-surface">
            <header className="border-b border-brand-100 bg-white">
                <PageContainer className="flex h-[72px] items-center justify-between">
                    <BrandLogo />
                    <div className="flex items-center gap-3">
                        <span className="hidden text-sm font-medium text-ink-600 sm:inline">
                            {title}
                        </span>
                        {navigation.length > 0 && (
                            <Button
                                aria-expanded={mobileMenuOpen}
                                aria-label={mobileMenuOpen ? "Close workspace menu" : "Open workspace menu"}
                                className="size-10 min-h-10 p-0 md:hidden"
                                onClick={() => setMobileMenuOpen((open) => !open)}
                                variant="secondary"
                            >
                                {mobileMenuOpen
                                    ? <X aria-hidden="true" size={18} />
                                    : <Menu aria-hidden="true" size={18} />}
                            </Button>
                        )}
                    </div>
                </PageContainer>
                {mobileMenuOpen && (
                    <nav aria-label="Workspace navigation" className="grid gap-1 border-t border-brand-100 px-5 py-3 md:hidden">
                        {navigation.map(({ label, to, icon: Icon }) => (
                            <NavLink
                                className={({ isActive }) => cn(
                                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium",
                                    isActive ? "bg-brand-50 text-brand-700" : "text-ink-600"
                                )}
                                key={to}
                                onClick={() => setMobileMenuOpen(false)}
                                to={to}
                            >
                                {Icon && <Icon aria-hidden="true" size={17} />}
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                )}
            </header>
            <PageContainer className="grid gap-8 py-8 md:grid-cols-[220px_1fr] lg:gap-12 lg:py-10">
                <aside className="hidden md:block">
                    <nav aria-label="Workspace navigation" className="sticky top-24 grid gap-2">
                        {navigation.map(({ label, to, icon: Icon }) => (
                            <NavLink
                                className={({ isActive }) => cn(
                                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                                    isActive
                                        ? "bg-brand-50 text-brand-700"
                                        : "text-ink-600 hover:bg-white hover:text-brand-700"
                                )}
                                key={to}
                                to={to}
                            >
                                {Icon && <Icon aria-hidden="true" size={17} />}
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                </aside>
                <section className="min-w-0">
                    {children || <Outlet />}
                </section>
            </PageContainer>
        </div>
    );
}

export default DashboardLayout;
