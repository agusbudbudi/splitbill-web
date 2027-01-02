"use client";

import React, { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { DatePicker, addDaysValue, toDateValue, type DatePreset } from "@/components/ui/DatePicker";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { FilterState } from "@/hooks/useTransactionFilter";

interface TransactionFilterBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilter: (filters: FilterState) => void;
  onResetFilter: () => void;
  currentFilters: FilterState;
}

interface DateFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  presets?: DatePreset[];
  errorId?: string;
}

function DateField({ id, label, value, onChange, min, max, presets, errorId }: DateFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block px-1 text-sm font-bold text-foreground">
        {label}
      </label>
      <DatePicker
        id={id}
        value={value}
        onChange={onChange}
        title={label}
        min={min}
        max={max}
        presets={presets}
        clearable
        aria-invalid={Boolean(errorId)}
        aria-describedby={errorId}
      />
    </div>
  );
}

export const TransactionFilterBottomSheet = ({
  isOpen,
  onClose,
  onApplyFilter,
  onResetFilter,
  currentFilters,
}: TransactionFilterBottomSheetProps) => {
  const id = useId();
  const [dateFrom, setDateFrom] = useState(currentFilters.dateFrom);
  const [dateTo, setDateTo] = useState(currentFilters.dateTo);
  const [error, setError] = useState("");

  // Start from the applied filters every time the sheet opens
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setDateFrom(currentFilters.dateFrom);
      setDateTo(currentFilters.dateTo);
      setError("");
    }
  }

  // Also true for a filter that is on but whose dates were just cleared by hand
  const hasSomething = Boolean(
    dateFrom || dateTo || currentFilters.dateFrom || currentFilters.dateTo,
  );

  const validateAndApply = () => {
    if (dateFrom && dateTo && new Date(dateFrom) > new Date(dateTo)) {
      setError("Tanggal awal lewat dari tanggal akhir. Ubah salah satunya.");
      return;
    }
    onApplyFilter({ dateFrom, dateTo });
  };

  const errorId = error ? `${id}-error` : undefined;
  // History has nothing after today
  const today = toDateValue(new Date());

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Filter tanggal"
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            onClick={onResetFilter}
            className="h-12 border-slate-200 font-bold shadow-none"
            disabled={!hasSomething}
          >
            Hapus filter
          </Button>
          <Button
            onClick={validateAndApply}
            className="h-12 font-bold"
            disabled={!hasSomething}
          >
            Terapkan
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <DateField
          id={`${id}-from`}
          label="Dari tanggal"
          value={dateFrom}
          max={dateTo || today}
          presets={[
            { label: "7 hari lalu", value: addDaysValue(-7) },
            { label: "30 hari lalu", value: addDaysValue(-30) },
            { label: "Awal bulan ini", value: toDateValue(new Date(new Date().getFullYear(), new Date().getMonth(), 1)) },
          ]}
          onChange={(value) => {
            setDateFrom(value);
            setError("");
          }}
          errorId={errorId}
        />
        <DateField
          id={`${id}-to`}
          label="Sampai tanggal"
          value={dateTo}
          min={dateFrom || undefined}
          max={today}
          presets={[{ label: "Hari ini", value: today }]}
          onChange={(value) => {
            setDateTo(value);
            setError("");
          }}
          errorId={errorId}
        />
        {error && (
          <p id={errorId} role="alert" className="px-1 text-xs font-medium text-destructive">
            {error}
          </p>
        )}
      </div>
    </BottomSheet>
  );
};
