"use client";

import { useState, ChangeEvent, FormEvent, ForwardedRef, forwardRef } from "react";
import { Button } from "./Button";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
}

export const SearchBar = forwardRef<HTMLFormElement, SearchBarProps>(
  (
    { value, onChange, onSubmit, placeholder = "Cari judul, penulis, atau ISBN", id = "cari", "aria-label": ariaLabel = "Cari buku" },
    ref
  ) => {
    const [showClear, setShowClear] = useState(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      onChange(newValue);
      setShowClear(newValue.length > 0);
    };

    const handleClear = (e: React.MouseEvent) => {
      e.preventDefault();
      onChange("");
      setShowClear(false);
      (document.getElementById(id) as HTMLInputElement)?.focus();
    };

    return (
      <form onSubmit={onSubmit} ref={ref} className="flex flex-col sm:flex-row gap-2 w-full" role="search">
        <div className="relative flex-1">
          <label htmlFor={id} className="sr-only">
            {ariaLabel}
          </label>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </div>
          <input
            type="search"
            id={id}
            value={value}
            onChange={handleChange}
            onFocus={() => setShowClear(value.length > 0)}
            onBlur={() => setTimeout(() => setShowClear(false), 200)}
            placeholder={placeholder}
            className="w-full pl-10 pr-10 py-3 border border-border rounded-lg bg-surface text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent min-h-[44px]"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
          {showClear && value && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute inset-y-0 right-3 flex items-center justify-center min-w-[44px] min-h-[44px] text-text-muted hover:text-text transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg rounded"
              aria-label="Hapus pencarian"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <Button type="submit" variant="primary" className="whitespace-nowrap">
          Cari
        </Button>
      </form>
    );
  }
);

SearchBar.displayName = "SearchBar";