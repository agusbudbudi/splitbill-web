import { calculateBill, type SplitBillData } from "@/hooks/useBillCalculations";
import { isIncomplete } from "@/components/splitbill/IncompleteBadge";

/**
 * Why a bill can't be calculated or saved yet, in the order the user should
 * fix them:
 *   - "friends":    fewer than 2 people
 *   - "total":      the assigned total is Rp0 or less (no items, items nobody
 *                   shares, or a discount bigger than the items)
 *   - "incomplete": a row still misses who shares it or who paid (the same
 *                   rule step 2's Lanjut and the amber row highlight use)
 *
 * The one check behind every save path (wizard steps 3/4, ?finalize=true,
 * the chat agent) and the wizard's entry guards, so they can't drift apart.
 * The backend does not reject these bills, so this is the only gate.
 */
export type BillIssue = "friends" | "total" | "incomplete";

export function getBillIssue(bill: SplitBillData): BillIssue | null {
  if (bill.people.length < 2) return "friends";
  if (calculateBill(bill).totalSpent <= 0) return "total";
  if (bill.expenses.some(isIncomplete) || bill.additionalExpenses.some(isIncomplete)) {
    return "incomplete";
  }
  return null;
}

/** Short, plain message for places without a guard sheet (toasts). */
export const BILL_ISSUE_MESSAGE: Record<BillIssue, string> = {
  friends: "Split bill butuh minimal 2 orang",
  total: "Total tagihan harus lebih dari Rp0",
  incomplete: "Masih ada item yang belum lengkap",
};
