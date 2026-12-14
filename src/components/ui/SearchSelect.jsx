"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { controlClass } from "./fieldStyles";
import { useI18n } from "@/i18n";

export default function SearchSelect({
  id,
  value,
  onChange,
  onBlur,
  options = [],
  placeholder,
  searchPlaceholder,
  emptyMessage,
  invalid = false,
  disabled = false,
  className = "",
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  const selected = options.find((option) => String(option.value) === String(value)) || null;
  const placeholderText = placeholder || t("common.searchPlaceholder");
  const searchPlaceholderText = searchPlaceholder || t("common.searchPlaceholder");
  const emptyMessageText = emptyMessage || t("common.noResults");

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        setOpen(false);
        setQuery("");
        onBlur?.();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, onBlur]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((option) =>
      `${option.label} ${option.hint || ""} ${option.searchText || ""}`
        .toLowerCase()
        .includes(term)
    );
  }, [options, query]);

  const choose = (option) => {
    if (!option || option.disabled) return;
    onChange?.(option.value);
    onBlur?.();
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={controlClass(
          invalid,
          "flex items-center justify-between gap-2 text-left"
        )}
      >
        <span className={`truncate ${selected ? "text-gray-900" : "text-gray-400"}`}>
          {selected ? selected.label : placeholderText}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-gray-400 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
            <Search size={16} className="shrink-0 text-gray-400" aria-hidden="true" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setOpen(false);
                  setQuery("");
                }
                if (event.key === "Enter") {
                  event.preventDefault();
                  choose(filtered.find((option) => !option.disabled));
                }
              }}
              placeholder={searchPlaceholderText}
              className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
          </div>

          <ul role="listbox" aria-label={placeholderText} className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-gray-500">{emptyMessageText}</li>
            ) : (
              filtered.map((option) => {
                const isSelected = String(option.value) === String(value);
                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onClick={() => choose(option)}
                      className={`flex w-full items-start gap-2 px-3 py-2 text-left text-sm transition ${
                        option.disabled
                          ? "cursor-not-allowed opacity-50"
                          : "hover:bg-blue-50"
                      } ${isSelected ? "bg-blue-50/70" : ""}`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-gray-800">
                          {option.label}
                        </span>
                        {option.hint ? (
                          <span className="block truncate text-xs text-gray-500">
                            {option.hint}
                          </span>
                        ) : null}
                      </span>
                      {isSelected ? (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      ) : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
