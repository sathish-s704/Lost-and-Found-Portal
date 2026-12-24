import { Sparkles } from "lucide-react";
import { Outlet } from "react-router-dom";
import BrandLogo from "../components/layout/BrandLogo.jsx";

function AuthLayout({ children }) {
    return (
        <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_0.9fr]">
            <section className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-violet-500 p-12 text-white lg:flex lg:flex-col lg:justify-between">
                <div className="absolute -right-28 top-24 size-96 rounded-full border border-white/15" />
                <div className="absolute -right-12 top-40 size-64 rounded-full border border-white/15" />
                <BrandLogo light className="relative z-10" />
                <div className="relative z-10 max-w-lg">
                    <Sparkles aria-hidden="true" className="mb-6 text-brand-200" size={32} />
                    <h1 className="font-display text-5xl font-semibold leading-tight">
                        Good things find their way back.
                    </h1>
                    <p className="mt-5 max-w-md text-base leading-7 text-white/75">
                        A thoughtful community makes finding what matters feel a little easier.
                    </p>
                </div>
                <p className="relative z-10 text-sm text-white/60">FindIt · Lost &amp; Found, Together</p>
            </section>
            <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-8">
                <div className="w-full max-w-md">
                    <div className="mb-10 lg:hidden">
                        <BrandLogo />
                    </div>
                    {children || <Outlet />}
                </div>
            </section>
        </main>
    );
}

export default AuthLayout;
