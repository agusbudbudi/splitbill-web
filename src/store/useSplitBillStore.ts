import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BackendReceiptImage } from "@/lib/api/split-bills";

export interface Expense {
  id: string;
  item: string;
  amount: number;
  who: string[]; // names of people sharing the expense
  paidBy: string; // name of person who paid
  // Origin of the item (informational; undefined = manual for backward compat).
  // The receipt total-mismatch check uses `scanId`, not this field.
  source?: "scan" | "manual";
  // Which scanned receipt this item came from (see scannedReceipts)
  scanId?: string;
}

export interface AdditionalExpense {
  id: string;
  name: string;
  amount: number;
  who: string[];
  paidBy: string;
  splitType: "equally" | "proportionally";
  source?: "scan" | "manual";
  scanId?: string;
}

/** One imported AI scan: its id and the total printed on that receipt. */
export interface ScannedReceipt {
  scanId: string;
  total: number;
}

interface SplitBillState {
  activityName: string;
  people: string[];
  expenses: Expense[];
  additionalExpenses: AdditionalExpense[];
  selectedPaymentMethodIds: string[];

  lastPaidBy: string;
  lastWho: string[];

  // Draft persistence — MongoDB _id of the current in-progress draft
  draftId: string | null;

  // Non-VIP users see an interstitial ad before the step 4 result. Set once
  // it's been shown for this bill, so opening ?step=4 directly can't skip it
  // and the normal step 3 -> 4 path doesn't show it twice. Reset on finalize.
  hasSeenResultAd: boolean;

  // Split Later integration — links this session to a Split Later receipt
  sourceBucketId?: string;
  sourceReceiptId?: string;

  // Pending captured image from footer camera shortcut
  pendingCapturedImage?: string;

  // Scanned receipt images for interactive preview
  scannedReceiptImages: string[];

  // One entry per imported scan with the total printed on that receipt. The
  // total-mismatch check only counts receipts that still have items in the
  // draft, and compares each against the items carrying its scanId, so
  // re-scanning or deleting a receipt's items never leaves a stale total.
  // (Replaces the old running sum `scannedTotalAmount`, which never shrank.)
  scannedReceipts: ScannedReceipt[];

  // Receipt images already uploaded & linked to the current draft/record
  uploadedReceiptImages: BackendReceiptImage[];

  // Actions
  setActivityName: (name: string) => void;
  setSelectedPaymentMethodIds: (ids: string[]) => void;
  togglePaymentMethodSelection: (id: string) => void;
  addPerson: (name: string) => void;
  setPeople: (names: string[]) => void;
  removePerson: (name: string) => void;

  addExpense: (expense: Omit<Expense, "id">) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  removeExpense: (id: string) => void;
  setExpenses: (expenses: Expense[]) => void;
  setAllExpensesPaidBy: (name: string) => void;
  setAllExpensesWho: (names: string[]) => void;
  /** Sets `who` only on items nobody is splitting yet; assigned items are left alone */
  fillEmptyExpenseWho: (names: string[]) => void;

  addAdditionalExpense: (expense: Omit<AdditionalExpense, "id">) => void;
  updateAdditionalExpense: (
    id: string,
    expense: Partial<AdditionalExpense>,
  ) => void;
  removeAdditionalExpense: (id: string) => void;
  setAdditionalExpenses: (expenses: AdditionalExpense[]) => void;
  setAllAdditionalExpensesPaidBy: (name: string) => void;
  setAllAdditionalExpensesWho: (names: string[]) => void;

  setLastAssignment: (paidBy: string, who: string[]) => void;
  setSource: (bucketId: string, receiptId: string) => void;
  clearSource: () => void;
  setDraftId: (id: string) => void;
  clearDraftId: () => void;
  clearDraftAfterFinalize: () => void;
  setHasSeenResultAd: (seen: boolean) => void;
  setPendingCapturedImage: (image: string) => void;
  clearPendingCapturedImage: () => void;
  addScannedReceiptImage: (image: string) => void;
  clearScannedReceiptImages: () => void;
  addScannedReceipt: (receipt: ScannedReceipt) => void;
  clearScannedReceipts: () => void;
  addUploadedReceiptImages: (images: BackendReceiptImage[]) => void;
  clearUploadedReceiptImages: () => void;
}

export const useSplitBillStore = create<SplitBillState>()(
  persist(
    (set) => ({
      activityName: "",
      people: [],
      expenses: [],
      additionalExpenses: [],
      selectedPaymentMethodIds: [],
      lastPaidBy: "",
      lastWho: [],
      draftId: null,
      hasSeenResultAd: false,
      sourceBucketId: undefined,
      sourceReceiptId: undefined,
      pendingCapturedImage: undefined,
      scannedReceiptImages: [],
      scannedReceipts: [],
      uploadedReceiptImages: [],

      setActivityName: (activityName) => set({ activityName }),
      setSelectedPaymentMethodIds: (ids) =>
        set({ selectedPaymentMethodIds: ids }),
      togglePaymentMethodSelection: (id) =>
        set((state) => ({
          selectedPaymentMethodIds: state.selectedPaymentMethodIds.includes(id)
            ? state.selectedPaymentMethodIds.filter((i) => i !== id)
            : [...state.selectedPaymentMethodIds, id],
        })),

      addPerson: (name) =>
        set((state) => {
          if (state.people.includes(name)) return state;
          return {
            people: [...state.people, name],
            // Extra costs split with everyone (tax, service from a scan, quick
            // adds) keep meaning "everyone": the newcomer joins them too.
            additionalExpenses: state.additionalExpenses.map((a) =>
              state.people.length > 0 && state.people.every((p) => a.who.includes(p))
                ? { ...a, who: [...a.who, name] }
                : a,
            ),
          };
        }),

      setPeople: (names) =>
        set({ people: names }),

      removePerson: (name) =>
        set((state) => ({
          people: state.people.filter((p) => p !== name),
          expenses: state.expenses.map((e) => ({
            ...e,
            who: e.who.filter((w) => w !== name),
            paidBy: e.paidBy === name ? "" : e.paidBy,
          })),
          // Same cleanup for extra costs, so a removed person never keeps a
          // share or stays as payer (that row turns incomplete instead)
          additionalExpenses: state.additionalExpenses.map((a) => ({
            ...a,
            who: a.who.filter((w) => w !== name),
            paidBy: a.paidBy === name ? "" : a.paidBy,
          })),
          lastPaidBy: state.lastPaidBy === name ? "" : state.lastPaidBy,
          lastWho: state.lastWho.filter((w) => w !== name),
        })),

      addExpense: (expense) =>
        set((state) => ({
          expenses: [
            ...state.expenses,
            { ...expense, id: Math.random().toString(36).substring(7) },
          ],
          lastPaidBy: expense.paidBy || state.lastPaidBy,
          lastWho: expense.who.length > 0 ? expense.who : state.lastWho,
        })),

      updateExpense: (id, updatedExpense) =>
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id ? { ...e, ...updatedExpense } : e,
          ),
          lastPaidBy: updatedExpense.paidBy || state.lastPaidBy,
          lastWho: updatedExpense.who || state.lastWho,
        })),

      removeExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        })),

      setExpenses: (expenses) => set({ expenses }),

      setAllExpensesPaidBy: (name) =>
        set((state) => ({
          expenses: state.expenses.map((e) => ({
            ...e,
            paidBy: e.amount < 0 ? e.paidBy : name, // Exclude negative amounts (discounts)
          })),
          lastPaidBy: name,
        })),

      setAllExpensesWho: (names) =>
        set((state) => ({
          expenses: state.expenses.map((e) => ({ ...e, who: names })),
          lastWho: names,
        })),

      fillEmptyExpenseWho: (names) =>
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.who.length === 0 ? { ...e, who: [...names] } : e,
          ),
          // Same as the other bulk actions: the next manual item starts with this split
          lastWho: names,
        })),

      addAdditionalExpense: (expense) =>
        set((state) => {
          const nameLower = expense.name.toLowerCase();
          const isNamedDiscount = nameLower.includes("diskon") || nameLower.includes("discount");
          const finalAmount = isNamedDiscount ? -Math.abs(expense.amount) : expense.amount;
          const finalPaidBy = finalAmount < 0 ? "merchant" : expense.paidBy;
          return {
            additionalExpenses: [
              ...state.additionalExpenses,
              { ...expense, amount: finalAmount, paidBy: finalPaidBy, id: Math.random().toString(36).substring(7) },
            ],
            lastPaidBy: finalPaidBy || state.lastPaidBy,
            lastWho: expense.who.length > 0 ? expense.who : state.lastWho,
          };
        }),

      updateAdditionalExpense: (id, updatedExpense) =>
        set((state) => ({
          additionalExpenses: state.additionalExpenses.map((e) => {
            if (e.id === id) {
              const newFields = { ...e, ...updatedExpense };
              const nameLower = newFields.name.toLowerCase();
              const isNamedDiscount = nameLower.includes("diskon") || nameLower.includes("discount");
              const finalAmount = isNamedDiscount ? -Math.abs(newFields.amount) : newFields.amount;
              const finalPaidBy = finalAmount < 0 ? "merchant" : newFields.paidBy;
              return { ...newFields, amount: finalAmount, paidBy: finalPaidBy };
            }
            return e;
          }),
          lastPaidBy: updatedExpense.paidBy || state.lastPaidBy,
          lastWho: updatedExpense.who || state.lastWho,
        })),

      removeAdditionalExpense: (id) =>
        set((state) => ({
          additionalExpenses: state.additionalExpenses.filter(
            (e) => e.id !== id,
          ),
        })),

      setAdditionalExpenses: (expenses) =>
        set({
          additionalExpenses: expenses.map((e) => {
            const nameLower = e.name.toLowerCase();
            const isNamedDiscount = nameLower.includes("diskon") || nameLower.includes("discount");
            const amount = isNamedDiscount ? -Math.abs(e.amount) : e.amount;
            if (amount < 0) {
              return { ...e, amount, paidBy: "merchant" };
            }
            return { ...e, amount };
          }),
        }),

      setAllAdditionalExpensesPaidBy: (name) =>
        set((state) => ({
          additionalExpenses: state.additionalExpenses.map((e) => ({
            ...e,
            paidBy: e.amount < 0 ? e.paidBy : name, // Exclude negative amounts (merchant credits)
          })),
          lastPaidBy: name,
        })),

      setAllAdditionalExpensesWho: (names) =>
        set((state) => ({
          additionalExpenses: state.additionalExpenses.map((e) => ({
            ...e,
            who: names,
          })),
          lastWho: names,
        })),

      setLastAssignment: (paidBy, who) =>
        set({
          lastPaidBy: paidBy,
          lastWho: who,
        }),

      setSource: (bucketId, receiptId) =>
        set({
          sourceBucketId: bucketId,
          sourceReceiptId: receiptId,
        }),

      clearSource: () =>
        set({
          sourceBucketId: undefined,
          sourceReceiptId: undefined,
        }),

      setDraftId: (id) => set({ draftId: id }),

      clearDraftId: () => set({ draftId: null }),

      clearDraftAfterFinalize: () =>
        set({
          activityName: "",
          people: [],
          expenses: [],
          additionalExpenses: [],
          draftId: null,
          hasSeenResultAd: false,
          sourceBucketId: undefined,
          sourceReceiptId: undefined,
          pendingCapturedImage: undefined,
          scannedReceiptImages: [],
          scannedReceipts: [],
          uploadedReceiptImages: [],
        }),

      setHasSeenResultAd: (seen) => set({ hasSeenResultAd: seen }),

      setPendingCapturedImage: (image) =>
        set({ pendingCapturedImage: image }),

      clearPendingCapturedImage: () =>
        set({ pendingCapturedImage: undefined }),

      addScannedReceiptImage: (image) =>
        set((state) => ({
          scannedReceiptImages: [...state.scannedReceiptImages, image],
        })),

      clearScannedReceiptImages: () =>
        set({ scannedReceiptImages: [] }),

      addScannedReceipt: (receipt) =>
        set((state) => ({
          scannedReceipts: [...state.scannedReceipts, receipt],
        })),

      clearScannedReceipts: () => set({ scannedReceipts: [] }),

      addUploadedReceiptImages: (images) =>
        set((state) => ({
          uploadedReceiptImages: [...state.uploadedReceiptImages, ...images],
        })),

      clearUploadedReceiptImages: () =>
        set({ uploadedReceiptImages: [] }),
    }),
    {
      name: "split-bill-storage",
      partialize: (state) => {
        const { scannedReceiptImages, pendingCapturedImage, ...rest } = state;
        return rest;
      },
    },
  ),
);
