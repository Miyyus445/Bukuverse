"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChangeEvent } from "react";

type LanguageCode = "" | "id" | "en";

interface FilterBahasaProps {
  /** Kode bahasa saat ini dari URL */
  currentLang: LanguageCode;
  /** Query pencarian saat ini (untuk dibawa ke URL baru) */
  searchQuery: string;
  /** Parameter by untuk pencarian by=author */
  by?: string;
}

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "", label: "Semua" },
  { code: "id", label: "Indonesia" },
  { code: "en", label: "English" },
];

export function FilterBahasa({ currentLang, searchQuery, by }: FilterBahasaProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const lang = e.target.value as LanguageCode;
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (lang) params.set("lang", lang);
    if (by) params.set("by", by);
    params.set("page", "1");
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Filter bahasa">
      <span className="text-sm text-text-secondary whitespace-nowrap hidden sm:inline">Bahasa:</span>
      <div className="flex items-center gap-1 bg-surface rounded-lg p-1" role="radiogroup" aria-label="Pilih bahasa">
        {LANGUAGES.map(({ code, label }) => (
          <label
            key={code}
            className="cursor-pointer"
          >
            <input
              type="radio"
              name="language-filter"
              value={code}
              checked={currentLang === code}
              onChange={handleChange}
              className="sr-only"
              aria-label={label}
            />
            <span
              className={`inline-flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors min-h-[44px] min-w-[44px] ${
                currentLang === code
                  ? "bg-primary text-white"
                  : "bg-surface border border-border text-text-secondary hover:text-text hover:bg-surface/80"
              }`}
            >
              {label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}