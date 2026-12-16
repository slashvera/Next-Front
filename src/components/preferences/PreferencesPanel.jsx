"use client";

import { useSession } from "next-auth/react";
import { Check, Languages, LayoutList, RotateCcw, Settings2, UserRound } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import { useI18n } from "@/i18n";
import { LOCALE_META, LOCALES } from "@/i18n/config";
import { usePreferences } from "@/preferences";
import { useNotify } from "@/hooks/useNotify";

function SectionTitle({ icon: Icon, title, hint }) {
  return (
    <div className="mb-4 flex items-start gap-2">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
        <Icon size={16} aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-fg">{title}</h2>
        {hint ? <p className="mt-0.5 text-xs text-fg-subtle">{hint}</p> : null}
      </div>
    </div>
  );
}

export default function PreferencesPanel({ showDocuments = true, showTableOptions = true }) {
  const { t, locale, setLocale } = useI18n();
  const { preferences, setPreference, resetPreferences } = usePreferences();
  const { data: session } = useSession();
  const notify = useNotify();

  const username = session?.user?.username || t("common.notAvailable");
  const roleKey = session?.user?.is_superuser
    ? "superuser"
    : session?.user?.role === "students"
      ? "student"
      : session?.user?.role === "tutors"
        ? "tutor"
        : "admin";

  const changeLanguage = (nextLocale) => {
    setLocale(nextLocale);
    notify.success(t("preferences.saved"));
  };

  const reset = () => {
    resetPreferences();
    notify.success(t("preferences.resetDone"));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings2}
        title={t("preferences.title")}
        description={showDocuments ? t("preferences.subtitle") : t("preferences.subtitleUser")}
      />

      <p className="text-xs text-fg-subtle">{t("preferences.autoSave")}</p>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle
            icon={Languages}
            title={t("preferences.language")}
            hint={t("preferences.languageHint")}
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {LOCALES.map((option) => {
              const active = locale === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => changeLanguage(option)}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] ${
                    active
                      ? "border-[var(--accent)] bg-accent-soft text-accent-fg"
                      : "border-line-strong bg-surface text-fg-muted hover:bg-surface-muted"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate">{LOCALE_META[option].label}</span>
                    <span className="block text-[11px] font-normal text-fg-subtle">
                      {LOCALE_META[option].short}
                    </span>
                  </span>
                  {active ? <Check size={16} aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>
        </Card>

        <Card>
          <SectionTitle
            icon={UserRound}
            title={t("preferences.profile")}
            hint={t("preferences.profileHint")}
          />
          <dl className="divide-y divide-line text-sm">
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-fg-subtle">{t("preferences.name")}</dt>
              <dd className="font-medium text-fg">{username}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-fg-subtle">{t("preferences.username")}</dt>
              <dd className="font-medium text-fg">{username}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-fg-subtle">{t("preferences.role")}</dt>
              <dd className="font-medium text-fg">{t(`roles.${roleKey}`)}</dd>
            </div>
            {session?.user?.is_superuser ? (
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-fg-subtle">{t("preferences.superuser")}</dt>
                <dd className="font-medium text-emerald-700">{t("common.yes")}</dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <Card>
          <SectionTitle icon={LayoutList} title={t("preferences.appearance")} />
          <div className="space-y-5">
            <div>
              <p className="mb-1.5 block text-sm font-medium text-fg-muted">{t("preferences.theme")}</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: "light", key: "preferences.themeLight" },
                  { value: "dark", key: "preferences.themeDark" },
                  { value: "system", key: "preferences.themeSystem" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={preferences.theme === option.value}
                    onClick={() => setPreference("theme", option.value)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] ${
                      preferences.theme === option.value
                        ? "border-[var(--accent)] bg-accent-soft text-accent-fg"
                        : "border-line-strong bg-surface text-fg-muted hover:bg-surface-muted"
                    }`}
                  >
                    {t(option.key)}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-fg-subtle">{t("preferences.themeHint")}</p>
            </div>

            {showTableOptions ? (
              <>
                <fieldset>
                  <legend className="mb-1.5 block text-sm font-medium text-fg-muted">
                    {t("preferences.density")}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: "comfortable", key: "preferences.comfortable" },
                      { value: "compact", key: "preferences.compact" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={preferences.density === option.value}
                        onClick={() => setPreference("density", option.value)}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] ${
                          preferences.density === option.value
                            ? "border-[var(--accent)] bg-accent-soft text-accent-fg"
                            : "border-line-strong bg-surface text-fg-muted hover:bg-surface-muted"
                        }`}
                      >
                        {t(option.key)}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="page-size" className="mb-1.5 block text-sm font-medium text-fg-muted">
                    {t("preferences.pageSize")}
                  </label>
                  <Select
                    id="page-size"
                    value={preferences.pageSize}
                    onChange={(event) => setPreference("pageSize", Number(event.target.value))}
                  >
                    {[10, 25, 50].map((size) => (
                      <option key={size} value={size}>
                        {t("common.rowsPerPage", { count: size })}
                      </option>
                    ))}
                  </Select>
                </div>
              </>
            ) : null}
          </div>
        </Card>

        {showDocuments ? (
          <Card>
            <SectionTitle icon={Settings2} title={t("preferences.documents")} />
            <div className="space-y-4">
              <label
                htmlFor="pref-signatures"
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface-muted/60 p-3"
              >
                <input
                  id="pref-signatures"
                  type="checkbox"
                  checked={preferences.signatures}
                  onChange={(event) => setPreference("signatures", event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-line-strong accent-[var(--accent)] focus:ring-[var(--accent)]"
                />
                <span>
                  <span className="block text-sm font-medium text-fg">
                    {t("preferences.signatures")}
                  </span>
                  <span className="block text-xs text-fg-subtle">
                    {t("preferences.signaturesHint")}
                  </span>
                </span>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pref-place" className="mb-1.5 block text-sm font-medium text-fg-muted">
                    {t("preferences.place")}
                  </label>
                  <Input
                    id="pref-place"
                    value={preferences.place}
                    onChange={(event) => setPreference("place", event.target.value)}
                  />
                </div>
                <div>
                  <label
                    htmlFor="pref-coordination"
                    className="mb-1.5 block text-sm font-medium text-fg-muted"
                  >
                    {t("preferences.coordination")}
                  </label>
                  <Input
                    id="pref-coordination"
                    value={preferences.coordination}
                    onChange={(event) => setPreference("coordination", event.target.value)}
                  />
                </div>
              </div>

              <fieldset>
                <legend className="mb-1.5 block text-sm font-medium text-fg-muted">
                  {t("preferences.defaultPeriod")}
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pref-year" className="mb-1 block text-xs text-fg-subtle">
                      {t("preferences.year")}
                    </label>
                    <Input
                      id="pref-year"
                      type="number"
                      min="2000"
                      max="2100"
                      placeholder={String(new Date().getFullYear())}
                      value={preferences.defaultYear}
                      onChange={(event) => setPreference("defaultYear", event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="pref-semester" className="mb-1 block text-xs text-fg-subtle">
                      {t("preferences.semester")}
                    </label>
                    <Select
                      id="pref-semester"
                      value={preferences.defaultSemester}
                      onChange={(event) => setPreference("defaultSemester", event.target.value)}
                    >
                      <option value="">{t("common.allSemesters")}</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                    </Select>
                  </div>
                </div>
              </fieldset>
            </div>
          </Card>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-xs text-fg-subtle">{t("preferences.resetHint")}</p>
        <Button variant="secondary" icon={RotateCcw} onClick={reset}>
          {t("preferences.reset")}
        </Button>
      </div>
    </div>
  );
}
