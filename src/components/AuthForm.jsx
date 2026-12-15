"use client";

import { useState } from "react";
import { User, Lock, ShieldUser } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n";
import Spinner from "@/components/ui/Spinner";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      redirect: false,
      username: formData.username,
      password: formData.password,
    });

    if (result?.error) {
      setError(t("auth.invalid"));
      setLoading(false);
    } else {
      const res = await fetch("/api/auth/session");
      const session = await res.json();

      const role = session?.user?.role;
      const isSuper = session?.user?.is_superuser;

      if (role === "admin" || isSuper) {
        router.push("/administrador/dashboard");
      } else if (role === "tutors") {
        router.push("/tutor/dashboard");
      } else if (role === "students") {
        router.push("/student/dashboard");
      } else {
        router.push("/");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-fg" aria-busy={loading}>
      <div className="text-center">
        <ShieldUser size={48} className="mx-auto text-accent" aria-hidden="true" />
        <h2 className="mt-2 text-3xl font-bold">{t("auth.welcome")}</h2>
        <p className="text-sm text-fg-subtle">{t("auth.subtitle")}</p>
      </div>

      <div>
        <label
          htmlFor="login-username"
          className="mb-1.5 block text-sm font-medium text-fg-muted"
        >
          {t("auth.username")} <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <div className={`group flex items-center gap-3 rounded-xl border bg-surface-muted p-3 shadow-sm transition-colors duration-200 focus-within:bg-surface focus-within:ring-4 ${error ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-500/10" : "border-line focus-within:border-accent focus-within:ring-[var(--accent)]/10"}`}>
          <User size={20} className="shrink-0 text-fg-subtle transition-colors duration-200 group-focus-within:text-accent" aria-hidden="true" />
          <input
            id="login-username"
            type="text"
            name="username"
            autoComplete="username"
            autoFocus
            placeholder={t("auth.username")}
            value={formData.username}
            onChange={handleInput}
            disabled={loading}
            className="w-full bg-transparent text-fg outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-sm font-medium text-fg-muted"
        >
          {t("auth.password")} <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <div className={`group flex items-center gap-3 rounded-xl border bg-surface-muted p-3 shadow-sm transition-colors duration-200 focus-within:bg-surface focus-within:ring-4 ${error ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-500/10" : "border-line focus-within:border-accent focus-within:ring-[var(--accent)]/10"}`}>
          <Lock size={20} className="shrink-0 text-fg-subtle transition-colors duration-200 group-focus-within:text-accent" aria-hidden="true" />
          <input
            id="login-password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="********"
            value={formData.password}
            onChange={handleInput}
            disabled={loading}
            className="w-full bg-transparent text-fg outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent p-3 font-semibold text-white shadow-sm transition hover:bg-accent-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? <Spinner size="sm" tone="inherit" /> : null}
        <span>{loading ? t("auth.submitting") : t("auth.submit")}</span>
      </button>

      {error && (
        <div
          id="login-error"
          role="alert"
          className="rounded-lg border border-red-300 bg-red-100 p-2.5 text-center text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          {error}
        </div>
      )}
    </form>
  );
}
