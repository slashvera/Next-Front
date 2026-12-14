"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n";
import Button from "./Button";

export default function TablePagination({ page, totalPages, total, onPage }) {
  const { t, formatNumber } = useI18n();

  if (!total) return null;

  return (
    <nav
      aria-label={t("common.page")}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3"
    >
      <p className="text-xs text-slate-600" aria-live="polite">
        {t("admin.lists.totalCount", { count: formatNumber(total) })}
      </p>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          aria-label={t("common.previous")}
          icon={ChevronLeft}
        >
          <span className="hidden sm:inline">{t("common.previous")}</span>
        </Button>
        <span className="text-xs font-medium text-slate-600">
          {t("common.page")} {formatNumber(page)} {t("common.of")} {formatNumber(totalPages)}
        </span>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          aria-label={t("common.nextPage")}
          iconRight={ChevronRight}
        >
          <span className="hidden sm:inline">{t("common.nextPage")}</span>
        </Button>
      </div>
    </nav>
  );
}
