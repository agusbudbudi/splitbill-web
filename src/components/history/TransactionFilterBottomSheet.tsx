"use client";

import React, { useEffect, useId, useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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
  errorId?: string;
}

function DateField({ id, label, value, onChange, errorId }: DateFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block px-1 text-sm font-bold text-foreground">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(errorId)}
          aria-describedby={errorId}
          // The browser's own picker button sits invisibly on top of our icon
          className="relative pl-11 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-y-0 [&::-webkit-calendar-picker-indicator]:left-0 [&::-webkit-calendar-picker-indicator]:m-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-11 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:p-0 [&::-webkit-calendar-picker-indicator]:opacity-0"
        />
        <Calendar
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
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

  // Sync with current filters when opened
  useEffect(() => {
    if (isOpen) {
      setDateFrom(currentFilters.dateFrom);
      setDateTo(currentFilters.dateTo);
      setError("");
    }
  }, [isOpen, currentFilters]);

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

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Filter tanggal"
      showBackButton={false}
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
