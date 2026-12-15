
import { useState } from "react";

import {
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UsersRound,
  CalendarDays,
  ReceiptIndianRupee,
  AlertCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import Logo from "../components/Logo.jsx";

import useAuth from "../hooks/useAuth.js";

import getErrorMessage from "../utils/getErrorMessage.js";

const features = [
  {
    icon: UsersRound,
    title: "Patient & clinical management",
    description:
      "Manage patient records and consultations.",
  },
  {
    icon: CalendarDays,
    title: "Appointments & admissions",
    description:
      "Coordinate scheduling and inpatient care.",
  },
  {
    icon: ReceiptIndianRupee,
    title: "Billing & hospital operations",
    description:
      "Manage payments and hospital resources.",
  },
];

function Login() {
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [errors, setErrors] = useState({});

  const [serverError, setServerError] =
    useState("");

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
  };

  // Client-side form validation
  const validateForm = () => {
    const newErrors = {};

    const email = formData.email.trim();

    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      newErrors.email =
        "Please enter a valid email address.";
    } else if (email.length > 254) {
      newErrors.email = "Email address is too long.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length > 72) {
      newErrors.password = "Password is too long.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit login form
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setServerError("");

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const user = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      toast.success(`Welcome, ${user.name}!`);

    } catch (error) {
      const message = getErrorMessage(error);

      setServerError(message);

      toast.error(message);

    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white py-3.5 pl-11 pr-4
     text-sm text-text-primary outline-none transition
     placeholder:text-slate-400 disabled:bg-slate-50
     ${
       hasError
         ? "border-danger focus:ring-2 focus:ring-red-100"
         : "border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary-light"
     }`;

  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">

      {/* Left branding panel */}
      <section className="relative hidden min-h-screen flex-col overflow-hidden bg-secondary p-10 text-white lg:flex xl:p-14">

        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-500/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-teal-500/10"
        />

        {/* Logo */}
        <div className="relative z-10">
          <Logo light />
        </div>

        {/* Main branding content */}
        <div className="relative z-10 flex flex-1 flex-col justify-center py-16">

          <div className="mb-6 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-teal-100">
            Connected Healthcare
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Better care.

            <span className="mt-2 block text-teal-300">
              Smarter operations.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-slate-300">
            Manage your hospital's entire patient
            journey through one connected platform.
          </p>

          {/* Feature list */}
          <div className="mt-10 space-y-6">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                    <Icon
                      size={23}
                      className="text-teal-300"
                    />
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      {feature.title}
                    </h2>

                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}

          </div>
        </div>

        {/* Branding footer */}
        <div className="relative z-10 border-t border-white/10 pt-6">

          <p className="text-xs text-slate-300">
            Hospital Information Management System
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Simplifying hospital workflows.
          </p>

        </div>

      </section>

      {/* Right login panel */}
      <section className="flex min-h-screen flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">

        <div className="mx-auto w-full max-w-md">

          {/* Mobile logo */}
          <div className="mb-12 lg:hidden">
            <Logo />
          </div>

          {/* Login heading */}
          <div className="mb-9">

            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary-dark">
              Staff Portal
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Welcome back
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-text-muted">
              Sign in to access your hospital workspace.
            </p>

          </div>

          {/* Server error */}
          {serverError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-danger"
            >
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
              />

              <p>{serverError}</p>
            </div>
          )}

          {/* Login form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6"
          >

            {/* Email field */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="relative">

                <Mail
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  autoComplete="username"
                  maxLength={254}
                  required
                  disabled={submitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email
                      ? "email-error"
                      : undefined
                  }
                  className={inputClass(errors.email)}
                />

              </div>

              {errors.email && (
                <p
                  id="email-error"
                  role="alert"
                  className="mt-2 text-xs text-danger"
                >
                  {errors.email}
                </p>
              )}

            </div>

            {/* Password field */}
            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  maxLength={72}
                  required
                  disabled={submitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? "password-error"
                      : undefined
                  }
                  className={`${inputClass(
                    errors.password
                  )} !pr-12`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-primary"
                >

                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}

                </button>

              </div>

              {errors.password && (
                <p
                  id="password-error"
                  role="alert"
                  className="mt-2 text-xs text-danger"
                >
                  {errors.password}
                </p>
              )}

            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary-dark px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
            >

              {submitting ? (
                <>
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />

                  Signing in...
                </>
              ) : (
                <>
                  Sign in

                  <ArrowRight size={18} />
                </>
              )}

            </button>

          </form>

          {/* Security information */}
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-text-muted">

            <ShieldCheck
              size={17}
              className="text-primary-dark"
            />

            Secure hospital staff access

          </div>

          {/* Support information */}
          <div className="mt-10 border-t border-slate-200 pt-6 text-center">

            <p className="text-xs leading-relaxed text-text-muted">
              Having trouble signing in?
            </p>

            <p className="mt-1 text-xs font-medium text-slate-600">
              Contact your hospital administrator.
            </p>

          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-slate-500">
            &copy; {new Date().getFullYear()} HIMS.
            Authorized personnel only.
          </p>

        </div>

      </section>

    </main>
  );
}

export default Login;
