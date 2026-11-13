interface BadgeProps {
  /** Kode bahasa: 'id' | 'en' */
  lang: "id" | "en";
  /** Variasi tampilan: 'card' (ID/EN) atau 'detail' (Indonesia/English) */
  variant?: "card" | "detail";
  className?: string;
}

export function Badge({ lang, variant = "card", className = "" }: BadgeProps) {
  const labels = {
    card: { id: "ID", en: "EN" },
    detail: { id: "Indonesia", en: "English" },
  };

  const label = labels[variant][lang];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-surface border border-border text-text-secondary ${className}`}
    >
      {label}
    </span>
  );
}