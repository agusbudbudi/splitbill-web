"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronRight, Plus, Search } from "lucide-react";
import { DynamicFinLogo } from "./DynamicFinLogo";
import { BANK_LOGOS, EWALLET_LOGOS, type ProviderLogoInfo } from "@/lib/providerLogos";

type ProviderEntry = { value: string; info: ProviderLogoInfo };

const toEntries = (map: Record<string, ProviderLogoInfo>) =>
  Object.entries(map)
    .filter(([key]) => key !== "BankTransfer")
    .map(([value, info]) => ({ value, info }));

const POPULAR_BANKS = toEntries(BANK_LOGOS).filter((p) => p.info.popular);
const OTHER_BANKS = toEntries(BANK_LOGOS).filter((p) => !p.info.popular);
const EWALLETS = toEntries(EWALLET_LOGOS);

const ProviderLogo = ({ entry, className }: { entry: ProviderEntry; className?: string }) =>
  entry.info.slug ? (
    <DynamicFinLogo slug={entry.info.slug} alt={entry.value} className={className} />
  ) : (
    <img src={entry.info.image} alt={entry.value} className={cn("object-contain", className)} />
  );

const tileClass =
  "relative h-14 rounded-sm border border-muted-foreground/15 bg-white flex items-center justify-center p-2 transition-all hover:border-primary/40 active:scale-[0.97] cursor-pointer";

const ProviderTile = ({ entry, onSelect }: { entry: ProviderEntry; onSelect: (value: string) => void }) => (
  <button type="button" onClick={() => onSelect(entry.value)} aria-label={entry.value} className={tileClass}>
    {entry.info.square ? (
      // Square mark alone reads as a tiny icon: pair it with the name
      <span className="flex min-w-0 flex-col items-center gap-0.5">
        <span className="h-6 w-6 shrink-0">
          <ProviderLogo entry={entry} className="w-full h-full" />
        </span>
        <span className="max-w-full truncate text-[11px] font-medium leading-tight text-foreground">{entry.value}</span>
      </span>
    ) : (
      <span className="h-7 w-20 flex items-center justify-center overflow-hidden">
        <ProviderLogo entry={entry} className="w-full h-full" />
      </span>
    )}
  </button>
);

interface ProviderPickerGridProps {
  onSelect: (provider: string) => void;
  onOpenOtherBanks: () => void;
}

/** Step 1: popular banks, a "Bank lain" tile, and e-wallets. One tap = next step. */
export const ProviderPickerGrid = ({ onSelect, onOpenOtherBanks }: ProviderPickerGridProps) => (
  <div className="space-y-5">
    <section>
      <p className="text-sm font-bold text-foreground mb-2 ml-1">Bank</p>
      <div className="grid grid-cols-3 gap-2">
        {POPULAR_BANKS.map((p) => (
          <ProviderTile key={p.value} entry={p} onSelect={onSelect} />
        ))}
      </div>
      <button
        type="button"
        onClick={onOpenOtherBanks}
        className="mt-2 flex w-full items-center justify-between rounded-sm border border-dashed border-primary/30 bg-primary/[0.03] px-4 py-3 text-left transition-colors hover:bg-primary/[0.06] active:scale-[0.99] cursor-pointer"
      >
        <span>
          <span className="block text-sm font-bold text-foreground">Bank lain</span>
          <span className="block text-xs text-muted-foreground">
            {OTHER_BANKS.slice(0, 4).map((p) => p.value).join(", ")}, dan lainnya
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-primary" />
      </button>
    </section>

    <section>
      <p className="text-sm font-bold text-foreground mb-2 ml-1">E-wallet</p>
      <div className="grid grid-cols-3 gap-2">
        {EWALLETS.map((p) => (
          <ProviderTile key={p.value} entry={p} onSelect={onSelect} />
        ))}
      </div>
    </section>
  </div>
);

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, "");

interface OtherBankListProps {
  onSelect: (provider: string) => void;
  /** Bank that isn't in our list: saved under its typed name. */
  onCustom: (bankName: string) => void;
}

/** "Bank lain": searchable list of every bank we have a logo for, plus free text. */
export const OtherBankList = ({ onSelect, onCustom }: OtherBankListProps) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Wait for the step transition before raising the keyboard
    const t = setTimeout(() => inputRef.current?.focus(), 150);
    return () => clearTimeout(t);
  }, []);

  const q = normalize(query);
  const all = useMemo(() => [...OTHER_BANKS, ...POPULAR_BANKS], []);
  const results = q
    ? all.filter(
        (p) => normalize(p.value).includes(q) || p.info.aliases?.some((a) => normalize(a).includes(q)),
      )
    : OTHER_BANKS;
  const trimmed = query.trim();

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !trimmed) return;
            if (results.length === 1) onSelect(results[0].value);
            else if (results.length === 0) onCustom(trimmed);
          }}
          placeholder="Cari nama bank"
          aria-label="Cari nama bank"
          autoComplete="off"
          enterKeyHint="search"
          className="flex h-12 w-full rounded-sm border border-primary/10 bg-white pl-10 pr-4 text-base sm:text-sm font-medium placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:border-primary/30 focus-visible:ring-2 focus-visible:ring-primary/10"
        />
      </div>

      <ul className="divide-y divide-slate-100 rounded-sm border border-slate-100 bg-white">
        {results.map((p) => (
          <li key={p.value}>
            <button
              type="button"
              onClick={() => onSelect(p.value)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
            >
              <span className="flex h-8 w-14 shrink-0 items-center justify-center overflow-hidden">
                <ProviderLogo entry={p} className="w-full h-full" />
              </span>
              <span className="flex-1 text-sm font-medium text-foreground">{p.value}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          </li>
        ))}

        {trimmed && results.length === 0 && (
          <li>
            <button
              type="button"
              onClick={() => onCustom(trimmed)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
            >
              <span className="flex h-8 w-14 shrink-0 items-center justify-center rounded-sm bg-primary/10 text-primary">
                <Plus className="h-4 w-4" />
              </span>
              <span className="flex-1 text-sm text-foreground">
                Pakai <span className="font-semibold">&ldquo;{trimmed}&rdquo;</span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          </li>
        )}
      </ul>

      {!trimmed && (
        <p className="px-1 text-xs text-muted-foreground">
          Bank kamu gak ada? Ketik namanya, nanti bisa langsung dipakai.
        </p>
      )}
    </div>
  );
};

export { ProviderLogo };
export type { ProviderEntry };
