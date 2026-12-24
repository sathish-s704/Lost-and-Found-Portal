import { ArrowRight, Heart, Menu, X } from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Button from "../components/common/Button.jsx";
import BrandLogo from "../components/layout/BrandLogo.jsx";
import PageContainer from "../components/layout/PageContainer.jsx";

function PublicLayout() {
    const [menuOpen, setMenuOpen] = useState(false);
    const links = [
        ["Browse items", "#recent-items"],
        ["Categories", "#categories"],
        ["How it works", "#how-it-works"],
        ["Why FindIt", "#why-findit"]
    ];

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="min-h-screen overflow-hidden bg-surface" id="top">
            <header className="sticky top-0 z-30 border-b border-brand-100/70 bg-white/80 backdrop-blur-xl">
                <PageContainer className="flex h-[72px] items-center justify-between">
                    <BrandLogo />
                    <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
                        {links.map(([label, href]) => (
                            <a className="text-sm font-medium text-ink-600 transition hover:text-brand-700" href={href} key={href}>
                        {label}
                            </a>
                        ))}
                    </nav>
                    <div className="hidden items-center gap-3 lg:flex">
                        <Button as="a" className="min-h-10 px-4 sm:px-5" href="#get-started" size="sm">
                            Report an item
                            <ArrowRight aria-hidden="true" size={16} />
                        </Button>
                    </div>
                    <button
                        aria-controls="mobile-navigation"
                        aria-expanded={menuOpen}
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        className="grid size-11 place-items-center rounded-xl border border-brand-100 text-ink-800 transition hover:bg-brand-50 lg:hidden"
                        onClick={() => setMenuOpen((open) => !open)}
                        type="button"
                    >
                        {menuOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
                    </button>
                </PageContainer>
                {menuOpen && (
                    <nav aria-label="Mobile navigation" className="border-t border-brand-100 bg-white px-5 py-4 shadow-lg lg:hidden" id="mobile-navigation">
                        <div className="mx-auto grid max-w-7xl gap-1">
                            {links.map(([label, href]) => (
                        <a className="rounded-xl px-4 py-3 text-sm font-medium text-ink-600 transition hover:bg-brand-50 hover:text-brand-700" href={href} key={href} onClick={closeMenu}>
                            {label}
                        </a>
                            ))}
                            <a className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-5 text-sm font-semibold text-white" href="#get-started" onClick={closeMenu}>
                        Report an item
                        <ArrowRight aria-hidden="true" size={16} />
                            </a>
                        </div>
                    </nav>
                )}
            </header>

            <main>
                <Outlet />
            </main>

            <footer className="border-t border-brand-100/70 bg-white">
                <PageContainer className="grid gap-8 py-10 md:grid-cols-[1fr_auto] md:items-center">
                    <div>
                        <BrandLogo />
                        <p className="mt-3 max-w-sm text-sm leading-6 text-ink-600">
                            Lost something? Let’s bring it home. FindIt helps communities reconnect people with the things they’ve lost.
                        </p>
                    </div>
                    <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-ink-600">
                        {links.map(([label, href]) => (
                            <a className="transition hover:text-brand-700" href={href} key={href}>
                        {label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex flex-col gap-2 border-t border-brand-100 pt-5 text-xs text-ink-400 md:col-span-2 md:flex-row md:items-center md:justify-between">
                        <span>© {new Date().getFullYear()} FindIt. Lost &amp; Found, together.</span>
                        <span className="inline-flex items-center gap-1.5">
                            Made with care for the moments that matter
                            <Heart aria-label="with care" className="text-brand-500" fill="currentColor" size={13} />
                        </span>
                    </div>
                </PageContainer>
            </footer>
        </div>
    );
}

export default PublicLayout;
