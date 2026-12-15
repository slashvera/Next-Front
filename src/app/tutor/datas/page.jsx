"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { getMyTutor, updateMyTutor } from "@/api/tutors";
import { useNotify } from "@/hooks/useNotify";
import { useI18n } from "@/i18n";

export default function MisDatosPage() {
  const [loading, setLoading] = useState(true);
  const [editable, setEditable] = useState(false);
  const [tutor, setTutor] = useState(null);
  const notify = useNotify();
  const { t } = useI18n();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { first_name: "", last_name: "", correo_tutor: "", gender: "O" },
  });

  useEffect(() => {
    const loadTutor = async () => {
      try {
        const res = await getMyTutor();
        setTutor(res.data);
        reset({
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          correo_tutor: res.data.correo_tutor || "",
          gender: res.data.gender || "O",
        });
      } catch (err) {
        console.error("Error cargando datos del tutor", err);
        notify.error(t("tutor.data.loadError"));
      } finally {
        setLoading(false);
      }
    };
    loadTutor();
  }, [notify, reset, t]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        correo_tutor: data.correo_tutor?.trim() || null,
        gender: data.gender || null,
      };
      const res = await updateMyTutor(payload);
      setTutor(res.data);
      notify.success(t("tutor.data.saved"));
      setEditable(false);
    } catch (err) {
      console.error("Error actualizando datos", err);
      const detail = err?.response?.data;
      if (detail && typeof detail === "object") {
        const msg = Object.values(detail).flat().join(" ");
        notify.error(msg || t("tutor.data.saveError"));
      } else {
        notify.error(t("tutor.data.saveError"));
      }
    }
  };

  const onCancel = () => {
    if (tutor) {
      reset({
        first_name: tutor.first_name || "",
        last_name: tutor.last_name || "",
        correo_tutor: tutor.correo_tutor || "",
        gender: tutor.gender || "O",
      });
    }
    setEditable(false);
  };

  return (
    <div className="flex min-h-screen justify-center items-start bg-surface-muted p-6">
      <main className="w-full max-w-3xl bg-surface shadow-md rounded-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">{t("tutor.data.title")}</h1>
            <p className="text-sm text-fg-subtle mt-1">{t("tutor.data.subtitle")}</p>
          </div>
          <div className="flex gap-2">
            {editable ? (
              <>
                <button
                  type="button"
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 duration-300 disabled:opacity-60"
                >
                  {isSubmitting ? t("common.saving") : t("tutor.data.save")}
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 bg-gray-200 text-fg-muted rounded-md hover:bg-gray-300 duration-300"
                >
                  {t("common.cancel")}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setEditable(true)}
                disabled={loading || !tutor}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 duration-300 disabled:opacity-60"
              >
                {t("tutor.data.edit")}
              </button>
            )}
          </div>
        </div>

        {loading ? (<div className="space-y-2 p-4" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-4 w-2/3" /><div className="skeleton h-4 w-1/2" /></div>) : !tutor ? (
          <p className="text-fg-muted text-center py-10">{t("tutor.data.notFound")}</p>
        ) : (
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="tutor-first-name" className="block text-sm font-semibold text-fg-muted mb-1">{t("tutor.data.name")}</label>
              <input
                id="tutor-first-name"
                type="text"
                {...register("first_name", { required: t("tutor.data.nameRequired") })}
                readOnly={!editable}
                className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`}
              />
              {errors.first_name && <p className="mt-1 text-sm text-red-500">{errors.first_name.message}</p>}
            </div>

            <div>
              <label htmlFor="tutor-last-name" className="block text-sm font-semibold text-fg-muted mb-1">{t("tutor.data.lastName")}</label>
              <input
                id="tutor-last-name"
                type="text"
                {...register("last_name", { required: t("tutor.data.lastNameRequired") })}
                readOnly={!editable}
                className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`}
              />
              {errors.last_name && <p className="mt-1 text-sm text-red-500">{errors.last_name.message}</p>}
            </div>

            <div>
              <label htmlFor="tutor-email" className="block text-sm font-semibold text-fg-muted mb-1">{t("tutor.data.email")}</label>
              <input
                id="tutor-email"
                type="email"
                {...register("correo_tutor", {
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: t("tutor.data.invalidEmail") },
                })}
                readOnly={!editable}
                placeholder={t("tutor.data.emailPlaceholder")}
                className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`}
              />
              {errors.correo_tutor && <p className="mt-1 text-sm text-red-500">{errors.correo_tutor.message}</p>}
            </div>

            <div>
              <label htmlFor="tutor-gender" className="block text-sm font-semibold text-fg-muted mb-1">{t("tutor.data.gender")}</label>
              <select
                id="tutor-gender"
                {...register("gender")}
                disabled={!editable}
                className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`}
              >
                <option value="M">{t("gender.Male")}</option>
                <option value="F">{t("gender.Female")}</option>
                <option value="O">{t("gender.Other")}</option>
              </select>
            </div>

            <div>
              <label htmlFor="tutor-account-user" className="block text-sm font-semibold text-fg-muted mb-1">{t("tutor.data.accountUser")}</label>
              <input
                id="tutor-account-user"
                type="text"
                value={tutor.username || ""}
                readOnly
                className="block w-full rounded-md border border-line-strong shadow-sm p-2 bg-surface-muted"
              />
              <p className="mt-1 text-xs text-fg-muted">{t("tutor.data.managed")}</p>
            </div>

            <div>
              <label htmlFor="tutor-account-email" className="block text-sm font-semibold text-fg-muted mb-1">{t("tutor.data.accountEmail")}</label>
              <input
                id="tutor-account-email"
                type="text"
                value={tutor.user_email || ""}
                readOnly
                className="block w-full rounded-md border border-line-strong shadow-sm p-2 bg-surface-muted"
              />
            </div>

            <div>
              <label htmlFor="tutor-status" className="block text-sm font-semibold text-fg-muted mb-1">{t("tutor.data.status")}</label>
              <input
                id="tutor-status"
                type="text"
                value={tutor.is_active ? t("status.activo") : t("status.inactivo")}
                readOnly
                className="block w-full rounded-md border border-line-strong shadow-sm p-2 bg-surface-muted"
              />
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
