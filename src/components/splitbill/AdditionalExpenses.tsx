"use client";

import React, { useState } from "react";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { SectionCard } from "@/components/ui/SectionCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Plus, Trash2, Tag, Check } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import {
  CheckMiniIcon,
  DiscountMiniIcon,
  OtherCostMiniIcon,
  ServiceMiniIcon,
  TaxMiniIcon,
} from "@/components/illustrations/icons/MiniIcons";
import { formatToIDR, cn } from "@/lib/utils";
import { PersonSelector } from "./PersonSelector";
import { EditAdditionalExpenseBottomSheet } from "./EditAdditionalExpenseBottomSheet";
import { Edit2 } from "lucide-react";
import { SplitBadge } from "./SplitBadge";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { PersonChip } from "./PersonChip";
import { INCOMPLETE_ROW_CLASS, IncompleteBadge, isIncomplete } from "./IncompleteBadge";
import { SplitTypeToggle } from "./SplitTypeToggle";
import { haptic } from "@/lib/utils/haptics";

const PREDEFINED_TYPES = [
  {
    id: "tax",
    label: "Pajak (Tax)",
    icon: TaxMiniIcon,
    hue: "blue" as const,
    defaultRate: 10,
    hint: "+10% nominal",
  },
  {
    id: "service",
    label: "Service",
    icon: ServiceMiniIcon,
    hue: "amber" as const,
    defaultRate: 5,
    hint: "+5% nominal",
  },
  {
    id: "discount",
    label: "Diskon",
    icon: DiscountMiniIcon,
    hue: "green" as const,
    defaultRate: 10,
    hint: "Ngurangin total",
  },
  {
    id: "other",
    label: "Lainnya",
    icon: OtherCostMiniIcon,
    hue: "violet" as const,
    defaultRate: 0,
    hint: "Nominal bebas",
  },
];

export const AdditionalExpenses = () => {
  const {
    expenses,
    additionalExpenses,
    addAdditionalExpense,
    removeAdditionalExpense,
    people,
  } = useSplitBillStore();

  const [isAdding, setIsAdding] = useState(false);
  const [selectedType, setSelectedType] = useState(PREDEFINED_TYPES[0]);
  const [name, setName] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [isPercentage, setIsPercentage] = useState(true);
  const [percentageStr, setPercentageStr] = useState("");
  const [selectedWho, setSelectedWho] = useState<string[]>([]);
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState<"equally" | "proportionally">(
    "proportionally",
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Calculate subtotal from main expenses
  const subtotal = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const isDiscount = selectedType.id === "discount";

  /** Signed amount of the cost being added. Discounts are always negative, so
   *  nobody has to type a minus sign; "Lainnya" may still be entered as -Rp. */
  const computeAmount = () => {
    const raw = isPercentage
      ? (subtotal * (parseFloat(percentageStr) || 0)) / 100
      : parseFloat(amountStr.replace(/[^-0-9]/g, "")) || 0;
    return isDiscount ? -Math.abs(raw) : raw;
  };

  const isInputNegative = () => computeAmount() < 0;

  const handleToggleWho = (name: string) => {
    haptic();
    setSelectedWho((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const handleAdd = () => {
    let finalName = name;
    let finalAmount = 0;

    if (selectedType.id !== "other") {
      finalName = selectedType.label;
    }

    if (isPercentage && subtotal > 0) {
      const pct = parseFloat(percentageStr) || 0;
      finalName = `${finalName} (${isDiscount ? Math.abs(pct) : pct}%)`;
    }
    finalAmount = computeAmount();

    if (finalAmount === 0) return;

    const isNegative = finalAmount < 0;
    const finalPaidBy = isNegative ? "merchant" : paidBy;

    if (selectedWho.length === 0 || (!finalPaidBy && !isNegative)) return;

    haptic("medium");
    addAdditionalExpense({
      name: finalName,
      amount: finalAmount,
      who: selectedWho,
      paidBy: finalPaidBy,
      splitType: splitType,
    });

    // Reset
    setIsAdding(false);
    setName("");
    setAmountStr("");
    setPercentageStr("");
    setSelectedWho([]);
    setPaidBy("");
    setSplitType("proportionally");
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (deletingId) {
      haptic("medium");
      removeAdditionalExpense(deletingId);
      setIsConfirmOpen(false);
      setDeletingId(null);
    }
  };

  const quickAdd = (type: typeof selectedType) => {
    setSelectedType(type);
    setName(type.id === "other" ? "" : type.label);
    if (type.defaultRate > 0) {
      setIsPercentage(true);
      setPercentageStr(type.defaultRate.toString());
    } else {
      setIsPercentage(false);
      setPercentageStr("");
    }
    setSelectedWho([...people]); // Default to everyone
    setSplitType(
      type.id === "tax" || type.id === "service" ? "proportionally" : "equally",
    );
    setIsAdding(true);
  };

  if (!expenses.length && !additionalExpenses.length) return null;

  // Quick-add tiles say so when that kind of cost is already in the list (still
  // tappable: some receipts really have two taxes)
  const alreadyAdded = (typeId: string) => {
    const words: Record<string, string[]> = {
      tax: ["pajak", "tax", "ppn", "pb1"],
      service: ["service"],
      discount: ["diskon", "discount", "potongan"],
    };
    const keys = words[typeId];
    if (!keys) return false;
    return additionalExpenses.some((a) => keys.some((k) => a.name.toLowerCase().includes(k)));
  };

  const previewAmount = computeAmount();
  const presets = isDiscount ? [5, 10, 20] : [5, 10, 11];

  return (
    <div className="space-y-3 max-sm:space-y-2">
        <div className="space-y-1 px-1 max-sm:px-0 max-sm:pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Biaya Tambahan</h3>
            {additionalExpenses.length > 0 && (
              <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded-full">
                {additionalExpenses.length} Item
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Pajak, service, atau diskon dari struk. Diskon otomatis ngurangin tagihan.
          </p>
        </div>

        {/* Each extra cost is its own block, separated like sections */}
          {additionalExpenses.map((adx) => (
            <SectionCard
              key={adx.id}
              id={`adx-row-${adx.id}`}
              data-incomplete={isIncomplete(adx) || undefined}
              className={cn(
                "flex flex-col p-4 gap-3 scroll-mt-28 transition-colors shadow-sm",
                isIncomplete(adx) && cn("border-amber-300", INCOMPLETE_ROW_CLASS),
              )}
            >
              <div className="flex justify-between items-start gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold leading-tight truncate">{adx.name}</span>
                    <SplitBadge type={adx.splitType} />
                  </div>
                  <span
                    className={cn(
                      "text-sm font-bold block leading-tight",
                      adx.amount < 0 ? "text-success" : "text-primary",
                    )}
                  >
                    {formatToIDR(adx.amount)}
                  </span>
                  {isIncomplete(adx) && <IncompleteBadge row={adx} />}
                </div>
                <div className="flex gap-3 sm:gap-1 shrink-0">
                  <button
                    onClick={() => {
                      haptic();
                      setEditingId(adx.id);
                    }}
                    aria-label={`Edit ${adx.name}`}
                    className="relative p-2 sm:p-1.5 rounded-sm bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all cursor-pointer after:absolute after:-inset-[7px] after:content-['']"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      haptic();
                      handleDeleteClick(adx.id);
                    }}
                    aria-label={`Hapus ${adx.name}`}
                    className="relative p-2 sm:p-1.5 rounded-sm bg-destructive/5 text-destructive hover:bg-destructive hover:text-white transition-all cursor-pointer after:absolute after:-inset-[7px] after:content-['']"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">Dibayar oleh <span className="font-normal">(yang nalangin bayar)</span></span>
                  <div className="flex flex-wrap gap-1.5">
                    {adx.amount < 0 ? (
                      <span className="inline-flex items-center gap-1.5 min-h-8 rounded-full bg-success/10 px-3 text-xs font-bold text-success">
                        <Tag className="w-3.5 h-3.5" />
                        Merchant (potongan toko)
                      </span>
                    ) : (
                      people.map((name) => (
                        <PersonChip
                          key={name}
                          name={name}
                          variant="payer"
                          selected={adx.paidBy === name}
                          onClick={(clicked) =>
                            useSplitBillStore.getState().updateAdditionalExpense(adx.id, {
                              paidBy: adx.paidBy === clicked ? "" : clicked,
                            })
                          }
                        />
                      ))
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs font-semibold text-muted-foreground">Split dengan</span>
                  {people.length > 0 && (
                    <button
                      onClick={() => {
                        const isAllSelected = adx.who.length === people.length;
                        useSplitBillStore.getState().updateAdditionalExpense(adx.id, {
                          who: isAllSelected ? [] : [...people],
                        });
                      }}
                      className="h-7 px-2.5 rounded-full bg-primary/5 hover:bg-primary/10 text-xs font-bold text-primary cursor-pointer active:scale-95 transition-all"
                    >
                      {adx.who.length === people.length ? (
                        "Batal pilih semua"
                      ) : (
                        <span className="flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          Pilih semua
                        </span>
                      )}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {people.map((name) => {
                    const isSelected = adx.who.includes(name);
                    return (
                      <PersonChip
                        key={name}
                        name={name}
                        variant="who"
                        selected={isSelected}
                        onClick={() => {
                          const newWho = isSelected
                            ? adx.who.filter((w) => w !== name)
                            : [...adx.who, name];
                          useSplitBillStore.getState().updateAdditionalExpense(adx.id, { who: newWho });
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </SectionCard>
          ))}

        {/* Add Actions: tiles open the add form in a bottom sheet */}
        <SectionCard className="p-4 space-y-2 shadow-sm">
          <span className="text-xs font-semibold text-muted-foreground px-1">Tambah Cepat</span>
          <div className="grid grid-cols-2 gap-2">
            {PREDEFINED_TYPES.map((type) => (
              <button
                key={type.id}
                onClick={() => {
                  haptic();
                  quickAdd(type);
                }}
                className="flex items-center gap-2.5 p-3 rounded-sm bg-slate-50 hover:bg-slate-100 active:scale-[0.98] transition-all cursor-pointer text-left"
              >
                <type.icon className="w-8 h-8" hue={type.hue} />
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight text-foreground truncate">{type.label}</p>
                  {alreadyAdded(type.id) ? (
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-semibold leading-tight text-success">
                      <CheckMiniIcon className="h-3 w-3" hue="green" />
                      Sudah ditambah
                    </p>
                  ) : (
                    <p className="text-[11px] leading-tight text-muted-foreground truncate mt-0.5">{type.hint}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </SectionCard>

        <BottomSheet
          isOpen={isAdding}
          onClose={() => setIsAdding(false)}
          title={`Tambah ${selectedType.label}`}
          footer={
            <Button
              onClick={handleAdd}
              className="w-full h-12 text-sm font-bold"
              variant="default"
              disabled={
                previewAmount === 0 ||
                (!paidBy && !isInputNegative()) ||
                selectedWho.length === 0
              }
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Tambah {selectedType.label}
              {previewAmount !== 0 && ` · ${formatToIDR(previewAmount)}`}
            </Button>
          }
        >
          <div id="adx-add-form" className="space-y-5">
            {selectedType.id === "other" && (
              <div className="space-y-2">
                <label className="text-sm font-bold px-1">Nama biaya</label>
                <Input
                  placeholder="Contoh: Ongkir, Parkir"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-base sm:text-sm"
                  autoComplete="off"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold px-1">
                {isDiscount ? "Besar diskon" : isPercentage ? "Persentase" : "Nominal"}
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  {isPercentage ? (
                    <>
                      <Input
                        inputMode="decimal"
                        placeholder="10"
                        value={percentageStr}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/[^-0-9.,]/g, "").replace(",", ".");
                          setPercentageStr(parseFloat(cleaned) > 100 ? "100" : cleaned);
                        }}
                        className="pr-10 text-base sm:text-sm font-bold"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                        %
                      </span>
                    </>
                  ) : (
                    <Input
                      inputMode={selectedType.id === "other" ? "text" : "numeric"}
                      placeholder="Rp 0"
                      value={amountStr}
                      onChange={(e) => {
                        const input = e.target.value;
                        // "Lainnya" may be negative (a custom cut); discounts are negated on save
                        const isNegative = !isDiscount && input.includes("-");
                        const numericVal = parseInt(input.replace(/[^0-9]/g, ""));
                        if (isNaN(numericVal)) {
                          setAmountStr(isNegative ? "-" : "");
                        } else {
                          setAmountStr((isNegative ? "-" : "") + formatToIDR(numericVal));
                        }
                      }}
                      className="text-base sm:text-sm font-bold"
                    />
                  )}
                </div>

                <div role="radiogroup" aria-label="Satuan" className="flex shrink-0 gap-1 rounded-sm bg-slate-200/70 p-1">
                  {[
                    { pct: true, label: "%" },
                    { pct: false, label: "Rp" },
                  ].map((unit) => (
                    <button
                      key={unit.label}
                      type="button"
                      role="radio"
                      aria-checked={isPercentage === unit.pct}
                      onClick={() => {
                        haptic();
                        setIsPercentage(unit.pct);
                      }}
                      className={cn(
                        "h-10 w-11 rounded-[6px] text-sm font-bold transition-colors cursor-pointer",
                        isPercentage === unit.pct
                          ? "bg-white text-primary shadow-[0_1px_3px_rgba(15,23,42,0.12)]"
                          : "text-slate-500",
                      )}
                    >
                      {unit.label}
                    </button>
                  ))}
                </div>
              </div>

              {isPercentage && (
                <div className="flex gap-2 pt-1">
                  {presets.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        haptic();
                        setPercentageStr(p.toString());
                      }}
                      className={cn(
                        "h-9 px-4 rounded-full text-sm font-semibold border transition-all cursor-pointer active:scale-95",
                        Math.abs(parseFloat(percentageStr)) === p
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-white border-slate-200 text-muted-foreground",
                      )}
                    >
                      {p}%
                    </button>
                  ))}
                </div>
              )}

              {isPercentage && (
                <p className="text-xs text-muted-foreground px-1">
                  {Math.abs(parseFloat(percentageStr) || 0)}% dari subtotal {formatToIDR(subtotal)} ={" "}
                  <span className={cn("font-bold", previewAmount < 0 ? "text-success" : "text-primary")}>
                    {formatToIDR(previewAmount)}
                  </span>
                </p>
              )}
            </div>

            {/* Split Type Selector */}
            <div className="space-y-2">
              <label className="text-sm font-bold px-1">Cara bagi</label>
              <SplitTypeToggle value={splitType} onChange={setSplitType} />
              <p className="text-xs text-muted-foreground px-1 leading-relaxed">
                {splitType === "proportionally"
                  ? "Dibagi sesuai besar belanja masing-masing orang."
                  : "Dibagi sama rata ke semua orang yang dipilih."}
              </p>
            </div>

            {/* Paid By Section */}
            {isInputNegative() ? (
              <div className="space-y-2">
                <label className="text-sm font-bold px-1">Dibayar oleh <span className="font-normal text-muted-foreground">(yang nalangin bayar)</span></label>
                <div className="flex items-start gap-2 rounded-sm bg-success/10 p-3 text-success">
                  <Tag className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="text-xs font-semibold leading-relaxed">
                    Potongan dari <strong>merchant</strong>, otomatis ngurangin tagihan tiap orang yang ikut.
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-sm font-bold px-1">Dibayar oleh <span className="font-normal text-muted-foreground">(yang nalangin bayar)</span></label>
                <div className="flex flex-wrap gap-4">
                  {people.map((name) => (
                    <PersonSelector
                      key={name}
                      name={name}
                      isSelected={paidBy === name}
                      onClick={(n) => {
                        haptic();
                        setPaidBy(n);
                      }}
                      size="md"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Split With Section */}
            <div className="space-y-3 border-t border-slate-200/70 pt-4">
              <label className="text-sm font-bold px-1">Split dengan Siapa</label>
              <div className="flex flex-wrap gap-4">
                {people.map((name) => (
                  <PersonSelector
                    key={name}
                    name={name}
                    isSelected={selectedWho.includes(name)}
                    onClick={handleToggleWho}
                    size="md"
                  />
                ))}
              </div>
            </div>
          </div>
        </BottomSheet>
        <EditAdditionalExpenseBottomSheet
          isOpen={!!editingId}
          onClose={() => setEditingId(null)}
          expenseId={editingId}
        />

        <ConfirmationModal
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={confirmDelete}
          title="Hapus biaya tambahan ini?"
          description="Biayanya bakal hilang dari split bill ini."
          confirmText="Ya, hapus"
          tone="danger"
        />
    </div>
  );
};
