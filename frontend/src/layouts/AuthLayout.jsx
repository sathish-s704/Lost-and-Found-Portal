import { useEffect, useState } from "react";
import { ArrowRight, LoaderCircle, LogOut, ShieldCheck } from "lucide-react";
import { Outlet } from "react-router-dom";
import toast from "react-hot-toast";
import BrandLogo from "../components/layout/BrandLogo.jsx";
import api from "../services/api.js";
import { useAuthStore } from "../store/authStore.js";

function AuthLayout() {
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);
    const clearUser = useAuthStore((state) => state.clearUser);
    const [checkingSession, setCheckingSession] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        api.get("/auth/me", { signal: controller.signal })
            .then(({ data }) => {
                if (!data?.success || !data.user) {
                    throw new Error("The profile response was incomplete.");
                }

                setUser(data.user);
            })
            .catch((error) => {
                if (controller.signal.aborted) return;
                if (error.response?.status === 401) {
                    if (!useAuthStore.getState().user) clearUser();
                    return;
                }

                console.error("Unable to verify the current FindIt session:", error);
                toast.error("We couldn’t verify your current sign-in. You can still continue.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setCheckingSession(false);
            });

        return () => controller.abort();
    }, [clearUser, setUser]);

    const handleLogout = async () => {
        setLoggingOut(true);

        try {
            const { data } = await api.post("/auth/logout");
            if (!data?.success) {
                throw new Error(data?.message || "Unable to sign out.");
            }

            clearUser();
            toast.success(data.message);
        } catch (error) {
            console.error("Unable to sign out of FindIt:", error);
            toast.error(error.response?.data?.message || "We couldn’t sign you out. Please try again.");
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <main className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_0.95fr]">
            <section className="relative flex min-h-[300px] flex-col overflow-hidden bg-gradient-to-br from-brand-800 via-brand-600 to-[#8B6EF0] px-6 pb-7 pt-6 text-white sm:min-h-[350px] sm:px-10 lg:sticky lg:top-0 lg:h-screen lg:min-h-screen lg:px-12 lg:pb-10 lg:pt-9">
                <div className="pointer-events-none absolute -right-36 -top-32 size-[440px] rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-16 top-8 size-[310px] rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-36 -left-28 size-[380px] rounded-full bg-[#18B89A]/20 blur-3xl" />
                <BrandLogo light className="relative z-10" />
                <div className="relative z-10 mt-7 max-w-[65%] sm:mt-10 lg:my-auto lg:max-w-lg">
                    <span className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/75">
                        <ShieldCheck aria-hidden="true" size={15} />
                        Lost &amp; Found, together
                    </span>
                    <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                        Good things find their way back.
                    </h1>
                    <p className="mt-3 hidden max-w-md text-sm leading-6 text-white/75 sm:block sm:text-base sm:leading-7">
                        Join a thoughtful community helping people reconnect with the belongings that matter.
                    </p>
                </div>
                <img
                    alt="Illustration of a backpack, wallet, phone, keys, and headphones"
                    className="pointer-events-none absolute -bottom-3 -right-5 w-[47%] max-w-[220px] drop-shadow-2xl sm:right-6 sm:w-[42%] sm:max-w-[270px] lg:relative lg:bottom-auto lg:right-auto lg:mt-[-3rem] lg:w-full lg:max-w-[510px] lg:self-center"
                    src="/findit-hero.svg"
                />
                <p className="relative z-10 mt-auto hidden pt-5 text-xs text-white/60 lg:block">
                    FindIt · Lost something? Let’s bring it home.
                </p>
            </section>

            <section className="flex min-h-[calc(100vh-300px)] items-center justify-center px-5 py-10 sm:min-h-[calc(100vh-350px)] sm:px-8 sm:py-12 lg:min-h-screen lg:px-10 lg:py-14">
                <div className="w-full max-w-[460px]">
                    {user && !checkingSession && (
                        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50/70 p-3.5">
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-ink-950">Signed in as {user.name}</span>
                                <span className="mt-0.5 block truncate text-xs text-ink-600">{user.email}</span>
                            </span>
                            <button
                                aria-label="Sign out of FindIt"
                                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-white px-3 text-xs font-semibold text-brand-700 shadow-sm transition hover:bg-brand-100 disabled:opacity-60"
                                disabled={loggingOut}
                                onClick={handleLogout}
                                type="button"
                            >
                                {loggingOut
                                    ? <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />
                                    : <LogOut aria-hidden="true" size={15} />}
                                <span className="hidden sm:inline">{loggingOut ? "Signing out" : "Sign out"}</span>
                            </button>
                        </div>
                    )}
                    <Outlet />
                    <a className="mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-ink-400 transition hover:text-brand-700" href="/">
                        Back to FindIt
                        <ArrowRight aria-hidden="true" className="rotate-180" size={13} />
                    </a>
                </div>
            </section>
        </main>
    );
}

export default AuthLayout;
