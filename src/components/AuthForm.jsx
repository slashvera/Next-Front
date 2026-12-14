"use client";

import { useState } from "react";
import { User, Lock, Loader2, ShieldUser } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n";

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
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-800">
      <div className="text-center">
        <ShieldUser size={48} className="mx-auto text-blue-600" aria-hidden="true" />
        <h2 className="mt-2 text-3xl font-bold">{t("auth.welcome")}</h2>
        <p className="text-sm text-slate-500">{t("auth.subtitle")}</p>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 focus-within:ring-2 focus-within:ring-blue-500">
        <User size={20} className="text-slate-500" aria-hidden="true" />
        <input
          type="text"
          name="username"
          placeholder={t("auth.username")}
          aria-label={t("auth.username")}
          value={formData.username}
          onChange={handleInput}
          className="w-full bg-transparent outline-none"
          required
        />
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 focus-within:ring-2 focus-within:ring-blue-500">
        <Lock size={20} className="text-slate-500" aria-hidden="true" />
        <input
          type="password"
          name="password"
          placeholder={t("auth.password")}
          aria-label={t("auth.password")}
          value={formData.password}
          onChange={handleInput}
          className="w-full bg-transparent outline-none"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-400"
      >
        {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
        {loading ? t("auth.submitting") : t("auth.submit")}
      </button>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-100 p-2 text-center text-red-700"
        >
          {error}
        </div>
      )}
    </form>
  );
}
