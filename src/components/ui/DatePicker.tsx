"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";

/**
 * Date field for app pages: a trigger that looks like `Input`, opening a
 * calendar in a `BottomSheet` (a centered modal from 1024px). Values are plain
 * `YYYY-MM-DD` strings, the same as `<input type="date">`, so comparing the
 * text compares the dates. Replaces the browser's own date input, which looks
 * different on every phone and ignores the app's language.
 */

export interface DatePreset {
  label: string;
  /** `YYYY-MM-DD` */
  value: string;
}

interface DatePickerProps {
  /** Goes on the trigger, so `<Field id>` labels it and `revealRow` can find it. */
  id?: string;
  /** `YYYY-MM-DD`, or "" for no date. */
  value: string;
  onChange: (value: string) => void;
  /** Title of the calendar sheet, usually the field label. */
  title?: string;
  placeholder?: string;
  /** Earliest pickable date, `YYYY-MM-DD`. */
  min?: string;
  /** Latest pickable date, `YYYY-MM-DD`. */
  max?: string;
  /** Shows "Hapus tanggal" in the sheet, for optional fields. */
  clearable?: boolean;
  /** Quick picks above the calendar, e.g. "Hari ini", "+7 hari". */
  presets?: DatePreset[];
  disabled?: boolean;
  className?: string;
  /** Accepted for parity with `fieldErrorProps`; a button can't carry it, the error text is linked instead. */
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const pad = (n: number) => String(n).padStart(2, "0");

/** Local date to `YYYY-MM-DD` (not toISOString, which shifts to UTC). */
export const toDateValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** `YYYY-MM-DD` to a local date at midnight. */
export const fromDateValue = (value: string) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** `YYYY-MM-DD` a number of days from `base` (default today). */
export const addDaysValue = (days: number, base?: string) => {
  const d = base ? fromDateValue(base) : new Date();
  d.setDate(d.getDate() + days);
  return toDateValue(d);
};

/** `YYYY-MM-DD` a number of months from today, clamped to the month's last day. */
export const addMonthsValue = (months: number) => {
  const today = new Date();
  const d = new Date(today.getFullYear(), today.getMonth() + months, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(today.getDate(), last));
  return toDateValue(d);
};

const formatTrigger = (value: string) =>
  fromDateValue(value).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const formatFull = (value: string) =>
  fromDateValue(value).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const formatMonth = (year: number, month: number) =>
  new Date(year, month, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });

/** 42 cells (6 weeks, Monday first) for a month, `null` outside it. */
function monthCells(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: 42 }, (_, i) => {
    const day = i - lead + 1;
    return day >= 1 && day <= days ? toDateValue(new Date(year, month, day)) : null;
  });
}

const clampValue = (value: string, min?: string, max?: string) =>
  min && value < min ? min : max && value > max ? max : value;

function MonthCalendar({
  value,
  min,
  max,
  onSelect,
}: {
  value: string;
  min?: string;
  max?: string;
  onSelect: (value: string) => void;
}) {
  const today = toDateValue(new Date());
  // The day that holds keyboard focus (roving tabindex); its month is the one shown
  const [focused, setFocused] = useState(() => clampValue(value || today, min, max));
  const [shouldFocus, setShouldFocus] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);

  const focusedDate = fromDateValue(focused);
  const year = focusedDate.getFullYear();
  const month = focusedDate.getMonth();
  const cells = monthCells(year, month);

  const isDisabled = (d: string) => (!!min && d < min) || (!!max && d > max);
  const monthStart = toDateValue(new Date(year, month, 1));
  const monthEnd = toDateValue(new Date(year, month + 1, 0));
  const canPrev = !min || min < monthStart;
  const canNext = !max || max > monthEnd;

  // Keyboard moves focus with the day, including across months
  useEffect(() => {
    if (!shouldFocus) return;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus({ preventScroll: true });
  }, [focused, shouldFocus]);

  const moveTo = (next: string, viaKeyboard: boolean) => {
    setShouldFocus(viaKeyboard);
    setFocused(clampValue(next, min, max));
  };

  const shiftMonth = (delta: number, viaKeyboard = false) => {
    const d = new Date(year, month + delta, 1);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(focusedDate.getDate(), last));
    moveTo(toDateValue(d), viaKeyboard);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const weekday = (focusedDate.getDay() + 6) % 7;
    const moves: Record<string, () => void> = {
      ArrowLeft: () => moveTo(addDaysValue(-1, focused), true),
      ArrowRight: () => moveTo(addDaysValue(1, focused), true),
      ArrowUp: () => moveTo(addDaysValue(-7, focused), true),
      ArrowDown: () => moveTo(addDaysValue(7, focused), true),
      Home: () => moveTo(addDaysValue(-weekday, focused), true),
      End: () => moveTo(addDaysValue(6 - weekday, focused), true),
      PageUp: () => shiftMonth(-1, true),
      PageDown: () => shiftMonth(1, true),
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      move();
    }
  };

  const navButton =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          disabled={!canPrev}
          aria-label="Bulan sebelumnya"
          className={navButton}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="text-base font-bold text-foreground" aria-live="polite">
          {formatMonth(year, month)}
        </p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          disabled={!canNext}
          aria-label="Bulan berikutnya"
          className={navButton}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-7" aria-hidden>
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-1 text-center text-xs font-semibold text-muted-foreground">
            {d}
          </span>
        ))}
      </div>

      <div ref={gridRef} role="group" aria-label={formatMonth(year, month)} className="grid grid-cols-7 gap-y-1" onKeyDown={onKeyDown}>
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} className="h-11" />;
          const selected = d === value;
          const isToday = d === today;
          const disabled = isDisabled(d);
          return (
            <div key={d} className="flex justify-center">
              <button
                type="button"
                data-date={d}
                tabIndex={d === focused ? 0 : -1}
                disabled={disabled}
                onClick={() => onSelect(d)}
                onFocus={() => d !== focused && setFocused(d)}
                aria-label={formatFull(d)}
                aria-pressed={selected}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-sm tabular-nums transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
                  selected
                    ? "bg-primary font-bold text-white"
                    : isToday
                      ? "font-bold text-primary ring-1 ring-inset ring-primary/40 hover:bg-primary/10"
                      : "font-medium text-foreground hover:bg-slate-100 active:bg-slate-200",
                  disabled && "cursor-not-allowed text-slate-300 ring-0 hover:bg-transparent",
                )}
              >
                {Number(d.slice(8))}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DatePicker({
  id,
  value,
  onChange,
  title = "Pilih tanggal",
  placeholder = "Pilih tanggal",
  min,
  max,
  clearable = false,
  presets,
  disabled,
  className,
  ...aria
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  const pick = (next: string) => {
    haptic("light");
    onChange(next);
    setOpen(false);
  };

  const usablePresets = presets?.filter((p) => !((min && p.value < min) || (max && p.value > max)));

  return (
    <>
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={aria["aria-describedby"]}
        className={cn(
          "flex h-12 w-full cursor-pointer items-center gap-3 rounded-sm border border-primary/10 bg-white px-4 text-left text-base font-medium transition-all sm:text-sm",
          "focus-visible:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className={cn("min-w-0 flex-1 truncate", value ? "text-foreground" : "text-muted-foreground/60")}>
          {value ? formatTrigger(value) : placeholder}
        </span>
      </button>

      <BottomSheet
        isOpen={open}
        onClose={() => setOpen(false)}
        title={title}
        description={value ? formatFull(value) : undefined}
        footer={
          clearable && value ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => pick("")}
              className="h-12 w-full border-slate-200 font-bold shadow-none"
            >
              Hapus tanggal
            </Button>
          ) : undefined
        }
      >
        <div className="space-y-4">
          {usablePresets && usablePresets.length > 0 && (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-hide sm:flex-wrap">
              {usablePresets.map((p) => {
                const selected = p.value === value;
                return (
                  <button
                    key={p.label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => pick(p.value)}
                    className={cn(
                      "relative h-8 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] active:scale-95",
                      selected
                        ? "border-primary bg-primary text-white"
                        : "border-slate-200 bg-white text-foreground hover:bg-slate-50",
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          )}
          {/* Remounts on open, so it starts at the current value's month */}
          {open && <MonthCalendar value={value} min={min} max={max} onSelect={pick} />}
        </div>
      </BottomSheet>
    </>
  );
}
