import { z } from "zod";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import PasswordField from "../../components/auth/PasswordField.jsx";
import Input from "../../components/common/Input.jsx";
import useAuth from "../../hooks/useAuth.js";
import useZodForm from "../../hooks/useZodForm.js";
import api from "../../services/api.js";

const loginSchema = z.object({
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(1, "Enter your password.")
});

const loginFields = new Set(["email", "password"]);

function LoginPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const registrationEmail = typeof location.state?.email === "string" ? location.state.email : "";
    const {
        formState: { errors, isSubmitting },
        handleSubmit,
        register,
        setError
    } = useZodForm(loginSchema, {
        defaultValues: {
            email: registrationEmail,
            password: ""
        },
        mode: "onBlur"
    });

    const submitLogin = async (values) => {
        try {
            const { data: loginData } = await api.post("/auth/login", {
                email: values.email,
                password: values.password
            });

            if (!loginData?.success) {
                throw new Error(loginData?.message || "We couldn’t sign you in.");
            }

            const { data: profileData } = await api.get("/auth/me");
            if (!profileData?.success || !profileData.user) {
                throw new Error(profileData?.message || "We couldn’t verify your sign-in.");
            }

            setUser(profileData.user);
            toast.success(profileData.message || "You’re signed in to FindIt.");
            const requestedPath = location.state?.from?.pathname;
            const destination = typeof requestedPath === "string"
                && requestedPath.startsWith("/")
                && !requestedPath.startsWith("//")
                ? `${requestedPath}${location.state.from.search || ""}${location.state.from.hash || ""}`
                : "/dashboard";
            navigate(destination, { replace: true });
        } catch (requestError) {
            const serverErrors = requestError.response?.data?.errors;
            if (Array.isArray(serverErrors)) {
                serverErrors.forEach(({ field, message }) => {
                    if (loginFields.has(field)) {
                        setError(field, { type: "server", message });
                    }
                });
            }

            console.error("Unable to sign in to FindIt:", requestError);
            toast.error(requestError.response?.data?.message || requestError.message || "We couldn’t sign you in. Please try again.");
        }
    };

    return (
        <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Welcome back</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">Sign in to FindIt</h2>
            <p className="mt-2 text-sm leading-6 text-ink-600">
                Pick up where you left off and help bring things home.
            </p>

            <form className="mt-8 grid gap-5" noValidate onSubmit={handleSubmit(submitLogin)}>
                <Input
                    autoComplete="email"
                    error={errors.email?.message}
                    id="login-email"
                    label="Email"
                    placeholder="you@example.com"
                    type="email"
                    {...register("email")}
                />
                <PasswordField
                    autoComplete="current-password"
                    error={errors.password?.message}
                    id="login-password"
                    label="Password"
                    name="password"
                    register={register}
                />

                <button
                    className="mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-6 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:pointer-events-none disabled:opacity-60"
                    disabled={isSubmitting}
                    type="submit"
                >
                    {isSubmitting ? (
                        <>
                            <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
                            Signing in…
                        </>
                    ) : (
                        <>
                            Sign in
                            <ArrowRight aria-hidden="true" size={17} />
                        </>
                    )}
                </button>
                <p className="flex items-center justify-center gap-2 text-xs text-ink-400">
                    <LockKeyhole aria-hidden="true" size={13} />
                    Secure sign-in with an HTTP-only session cookie.
                </p>
            </form>

            <p className="mt-8 text-center text-sm text-ink-600">
                New to FindIt?{" "}
                <Link className="font-semibold text-brand-700 hover:text-brand-800" to="/register">
                    Create an account
                </Link>
            </p>
        </div>
    );
}

export default LoginPage;
