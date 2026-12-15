"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { getMyStudent, updateMyStudent } from "@/api/students";
import { useNotify } from "@/hooks/useNotify";
import { useI18n } from "@/i18n";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function MisDatosPage() {
  const [loading, setLoading] = useState(true);
  const [editable, setEditable] = useState(false);
  const [student, setStudent] = useState(null);
  const notify = useNotify();
  const { t, formatDate } = useI18n();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { first_name: "", last_name: "", correo_std: "", city_std: "", fecha_nac: "", gender: "O" },
  });

  const rules = useMemo(() => ({
    first_name: { required: t("student.data.nameRequired") },
    last_name: { required: t("student.data.lastNameRequired") },
    correo_std: { pattern: { value: EMAIL_PATTERN, message: t("student.data.invalidEmail") } },
  }), [t]);

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const res = await getMyStudent();
        setStudent(res.data);
        reset({
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          correo_std: res.data.correo_std || "",
          city_std: res.data.city_std || "",
          fecha_nac: res.data.fecha_nac || "",
          gender: res.data.gender || "O",
        });
      } catch (err) {
        console.error("Error cargando datos del estudiante", err);
        notify.error(t("student.data.loadError"));
      } finally {
        setLoading(false);
      }
    };
    loadStudent();
  }, [notify, reset, t]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        correo_std: data.correo_std?.trim() || null,
        city_std: data.city_std?.trim() || null,
        fecha_nac: data.fecha_nac || null,
        gender: data.gender || null,
      };
      const res = await updateMyStudent(payload);
      setStudent(res.data);
      reset({
        first_name: res.data.first_name || "",
        last_name: res.data.last_name || "",
        correo_std: res.data.correo_std || "",
        city_std: res.data.city_std || "",
        fecha_nac: res.data.fecha_nac || "",
        gender: res.data.gender || "O",
      });
      notify.success(t("student.data.saved"));
      setEditable(false);
    } catch (err) {
      console.error("Error actualizando datos", err);
      const detail = err?.response?.data;
      const msg = detail && typeof detail === "object" ? Object.values(detail).flat().join(" ") : null;
      notify.error(msg || t("student.data.saveError"));
    }
  };

  const onCancel = () => {
    if (student) {
      reset({
        first_name: student.first_name || "",
        last_name: student.last_name || "",
        correo_std: student.correo_std || "",
        city_std: student.city_std || "",
        fecha_nac: student.fecha_nac || "",
        gender: student.gender || "O",
      });
    }
    setEditable(false);
  };

  return (
    <div className="flex min-h-screen justify-center items-start bg-surface-muted p-6">
      <main className="w-full max-w-3xl bg-surface shadow-md rounded-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">{t("student.data.title")}</h1>
            <p className="text-sm text-fg-muted mt-1">{t("student.data.subtitle")}</p>
          </div>
          <div className="flex gap-2">
            {editable ? (
              <>
                <button type="button" onClick={handleSubmit(onSubmit)} disabled={isSubmitting} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 duration-300 disabled:opacity-60">
                  {isSubmitting ? t("common.saving") : t("student.data.save")}
                </button>
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 text-fg-muted rounded-md hover:bg-gray-300 duration-300">{t("common.cancel")}</button>
              </>
            ) : (
              <button type="button" onClick={() => setEditable(true)} disabled={loading || !student} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 duration-300 disabled:opacity-60">{t("student.data.edit")}</button>
            )}
          </div>
        </div>

        {loading ? (<div className="space-y-2 p-4" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-4 w-2/3" /><div className="skeleton h-4 w-1/2" /></div>) : !student ? (
          <p className="text-fg-muted text-center py-10">{t("student.data.notFound")}</p>
        ) : (
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="student-data-first-name" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.name")}</label>
              <input id="student-data-first-name" type="text" {...register("first_name", rules.first_name)} readOnly={!editable} aria-invalid={errors.first_name ? "true" : undefined} className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`} />
              {errors.first_name && <p className="mt-1 text-sm text-red-600">{errors.first_name.message}</p>}
            </div>
            <div>
              <label htmlFor="student-data-last-name" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.lastName")}</label>
              <input id="student-data-last-name" type="text" {...register("last_name", rules.last_name)} readOnly={!editable} aria-invalid={errors.last_name ? "true" : undefined} className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`} />
              {errors.last_name && <p className="mt-1 text-sm text-red-600">{errors.last_name.message}</p>}
            </div>
            <div>
              <label htmlFor="student-data-email" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.email")}</label>
              <input id="student-data-email" type="email" {...register("correo_std", rules.correo_std)} readOnly={!editable} aria-invalid={errors.correo_std ? "true" : undefined} placeholder={t("common.email")} className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`} />
              {errors.correo_std && <p className="mt-1 text-sm text-red-600">{errors.correo_std.message}</p>}
            </div>
            <div>
              <label htmlFor="student-data-city" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.city")}</label>
              <input id="student-data-city" type="text" {...register("city_std")} readOnly={!editable} placeholder={t("student.data.cityPlaceholder")} className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`} />
            </div>
            <div>
              <label htmlFor="student-data-birth" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.birth")}</label>
              <input id="student-data-birth" type="date" {...register("fecha_nac")} readOnly={!editable} className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`} />
              {!editable && student.fecha_nac ? (
                <p className="mt-1 text-xs text-fg-subtle">{formatDate(student.fecha_nac)}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="student-data-gender" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.gender")}</label>
              <select id="student-data-gender" {...register("gender")} disabled={!editable} className={`block w-full rounded-md border border-line-strong shadow-sm p-2 ${editable ? "bg-surface" : "bg-surface-muted"}`}>
                <option value="M">{t("gender.Male")}</option>
                <option value="F">{t("gender.Female")}</option>
                <option value="O">{t("gender.Other")}</option>
              </select>
            </div>
            <div>
              <label htmlFor="student-data-username" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.accountUser")}</label>
              <input id="student-data-username" type="text" value={student.username || ""} readOnly className="block w-full rounded-md border border-line-strong shadow-sm p-2 bg-surface-muted" />
              <p className="mt-1 text-xs text-fg-subtle">{t("student.data.managed")}</p>
            </div>
            <div>
              <label htmlFor="student-data-account-email" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.accountEmail")}</label>
              <input id="student-data-account-email" type="text" value={student.user_email || ""} readOnly className="block w-full rounded-md border border-line-strong shadow-sm p-2 bg-surface-muted" />
            </div>
            <div>
              <label htmlFor="student-data-status" className="block text-sm font-semibold text-fg-muted mb-1">{t("student.data.status")}</label>
              <input id="student-data-status" type="text" value={student.is_active ? t("status.activo") : t("status.inactivo")} readOnly className="block w-full rounded-md border border-line-strong shadow-sm p-2 bg-surface-muted" />
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
