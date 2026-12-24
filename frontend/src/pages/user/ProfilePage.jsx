import { CalendarDays, CircleUserRound, Mail, Phone, ShieldCheck } from "lucide-react";
import dayjs from "dayjs";
import Skeleton from "../../components/common/Skeleton.jsx";
import { useCurrentUser } from "../../hooks/useDashboardData.js";

function ProfilePage() {
    const { data: user, error, isError, isPending, refetch } = useCurrentUser();
    const initials = (user?.name || "F").trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("");

    return (
        <div className="grid gap-6">
            <header>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600">Account details</p>
                <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink-950">My profile</h1>
                <p className="mt-2 text-sm text-ink-500">The profile information connected to your FindIt account.</p>
            </header>

            {isPending ? (
                <div className="grid gap-5">
                    <Skeleton className="h-52 rounded-[28px]" />
                    <Skeleton className="h-56 rounded-[28px]" />
                </div>
            ) : isError ? (
                <section className="rounded-[26px] border border-rose-100 bg-white p-7 text-center">
                    <h2 className="font-display text-lg font-bold text-ink-950">Profile information is unavailable</h2>
                    <p className="mt-2 text-sm text-ink-600">{error.message || "Please check your connection and try again."}</p>
                    <button className="mt-4 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white" onClick={() => refetch()} type="button">Try again</button>
                </section>
            ) : (
                <>
                    <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#30265E] via-[#5140B2] to-[#8066EE] p-6 text-white shadow-[0_24px_70px_-38px_rgba(54,39,132,0.65)] sm:p-8">
                        <div aria-hidden="true" className="absolute -right-10 -top-20 size-56 rounded-full border-[30px] border-white/5" />
                        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
                            <span className="grid size-20 shrink-0 place-items-center rounded-[26px] border border-white/20 bg-white/10 font-display text-2xl font-bold uppercase shadow-lg backdrop-blur">
                                {initials}
                            </span>
                            <div className="min-w-0">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/85">
                                    <ShieldCheck aria-hidden="true" size={13} />
                                    {user.role || "FindIt member"}
                                </span>
                                <h2 className="mt-3 truncate font-display text-2xl font-bold sm:text-3xl">{user.name}</h2>
                                <p className="mt-1 truncate text-sm text-white/70">{user.email}</p>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-[28px] border border-brand-100/80 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-5">
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-600">Personal information</p>
                            <h2 className="mt-1 font-display text-xl font-bold text-ink-950">Your account details</h2>
                        </div>
                        <dl className="grid gap-3 sm:grid-cols-2">
                            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-[#FBFAFF] p-4">
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><CircleUserRound aria-hidden="true" size={18} /></span>
                                <div className="min-w-0">
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">Full name</dt>
                                    <dd className="mt-1 truncate text-sm font-semibold text-ink-900">{user.name || "—"}</dd>
                                </div>
                            </div>
                            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-[#FBFAFF] p-4">
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F0ECFF] text-[#654BCF]"><Mail aria-hidden="true" size={18} /></span>
                                <div className="min-w-0">
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">Email address</dt>
                                    <dd className="mt-1 truncate text-sm font-semibold text-ink-900">{user.email || "—"}</dd>
                                </div>
                            </div>
                            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-[#FBFAFF] p-4">
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#E7F7F1] text-[#087E69]"><Phone aria-hidden="true" size={18} /></span>
                                <div className="min-w-0">
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">Phone number</dt>
                                    <dd className="mt-1 truncate text-sm font-semibold text-ink-900">{user.phone || "—"}</dd>
                                </div>
                            </div>
                            <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-[#FBFAFF] p-4">
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF6DF] text-[#946400]"><CalendarDays aria-hidden="true" size={18} /></span>
                                <div className="min-w-0">
                                    <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">Member since</dt>
                                    <dd className="mt-1 truncate text-sm font-semibold text-ink-900">
                                        {user.created_at && dayjs(user.created_at).isValid() ? dayjs(user.created_at).format("MMMM D, YYYY") : "—"}
                                    </dd>
                                </div>
                            </div>
                        </dl>
                    </section>
                </>
            )}
        </div>
    );
}

export default ProfilePage;
