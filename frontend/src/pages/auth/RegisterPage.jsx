import { z } from "zod";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Input from "../../components/common/Input.jsx";
import PasswordField from "../../components/auth/PasswordField.jsx";
import useZodForm from "../../hooks/useZodForm.js";
import api from "../../services/api.js";

const registrationSchema = z.object({
    name: z.string().trim().min(1, "Enter your full name.").max(100, "Name must be 100 characters or fewer."),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z.string()
        .trim()
        .min(1, "Enter your phone number.")
        .refine((phone) => /^[+\d\s().-]+$/.test(phone) && (phone.match(/\d/g) || []).length >= 7 && (phone.match(/\d/g) || []).length <= 15, "Enter a valid phone number."),
    password: z.string().min(8, "Password must contain at least 8 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
    termsAccepted: z.boolean().refine(Boolean, "Please accept the terms and conditions.")
}).refine((values) => !values.confirmPassword || values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"]
});

const registrationFields = new Set(["name", "email", "phone", "password"]);

function RegisterPage() {
    const navigate = useNavigate();
    const {
        formState: { errors, isSubmitting },
        handleSubmit,
        register,
        setError
    } = useZodForm(registrationSchema, {
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            termsAccepted: false
        },
        mode: "onBlur"
    });

    const submitRegistration = async (values) => {
        const { name, email, phone, password } = values;

        try {
            const { data } = await api.post("/auth/register", { name, email, phone, password });
            if (!data?.success) {
                throw new Error(data?.message || "We couldn’t create your account.");
            }

            toast.success(data.message);
            navigate("/login", {
                replace: true,
                state: { email, registered: true }
            });
        } catch (requestError) {
            const serverErrors = requestError.response?.data?.errors;
            if (Array.isArray(serverErrors)) {
                serverErrors.forEach(({ field, message }) => {
                    if (registrationFields.has(field)) {
                        setError(field, { type: "server", message });
                    }
                });
            }

            console.error("Unable to register FindIt account:", requestError);
            toast.error(requestError.response?.data?.message || requestError.message || "We couldn’t create your account. Please try again.");
        }
    };

    return (
        <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Join the community</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">Create your account</h2>
            <p className="mt-2 text-sm leading-6 text-ink-600">
                Make it easier for your community to help bring things home.
            </p>

            <form className="mt-7 grid gap-4" noValidate onSubmit={handleSubmit(submitRegistration)}>
                <Input
                    autoComplete="name"
                    error={errors.name?.message}
                    id="register-name"
                    label="Full name"
                    placeholder="Your full name"
                    {...register("name")}
                />
                <Input
                    autoComplete="email"
                    error={errors.email?.message}
                    id="register-email"
                    label="Email"
                    placeholder="you@example.com"
                    type="email"
                    {...register("email")}
                />
                <Input
                    autoComplete="tel"
                    error={errors.phone?.message}
                    id="register-phone"
                    label="Phone"
                    placeholder="+1 555 123 4567"
                    type="tel"
                    {...register("phone")}
                />
                <PasswordField
                    autoComplete="new-password"
                    error={errors.password?.message}
                    id="register-password"
                    label="Password"
                    name="password"
                    register={register}
                />
                <PasswordField
                    autoComplete="new-password"
                    error={errors.confirmPassword?.message}
                    id="register-confirm-password"
                    label="Confirm password"
                    name="confirmPassword"
                    register={register}
                />

                <div>
                    <label className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-ink-600" htmlFor="register-terms">
                        <input
                            aria-describedby={errors.termsAccepted ? "register-terms-error" : undefined}
                            aria-invalid={Boolean(errors.termsAccepted)}
                            className="mt-0.5 size-4 shrink-0 rounded border-brand-200 text-brand-600 accent-brand-600 focus:ring-brand-400"
                            id="register-terms"
                            type="checkbox"
                            {...register("termsAccepted")}
                        />
                        <span>I agree to FindIt’s terms and conditions.</span>
                    </label>
                    {errors.termsAccepted && (
                        <p className="mt-2 text-xs font-medium text-rose-600" id="register-terms-error">
                            {errors.termsAccepted.message}
                        </p>
                    )}
                </div>

                <button
                    className="mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-[#8066EE] px-6 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:pointer-events-none disabled:opacity-60"
                    disabled={isSubmitting}
                    type="submit"
                >
                    {isSubmitting ? (
                        <>
                            <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
                            Creating account…
                        </>
                    ) : (
                        <>
                            Create account
                            <ArrowRight aria-hidden="true" size={17} />
                        </>
                    )}
                </button>
                <p className="flex items-center justify-center gap-2 text-xs text-ink-400">
                    <LockKeyhole aria-hidden="true" size={13} />
                    Your password is never saved in your browser.
                </p>
            </form>

            <p className="mt-6 text-center text-sm text-ink-600">
                Already have an account?{" "}
                <Link className="font-semibold text-brand-700 hover:text-brand-800" to="/login">
                    Sign in
                </Link>
            </p>
        </div>
    );
}

export default RegisterPage;
