"use client";

import React from "react";
import { BucketReceipt, SplitLaterBucket } from "@/store/useSplitLaterStore";
import { useWalletStore, type SavedBill } from "@/store/useWalletStore";
import { ArrowRight, Check, ChevronDown, Copy, Share2 } from "lucide-react";
import { CheckMiniIcon, TransferMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { SplitBadge } from "@/components/splitbill/SplitBadge";
import { Button } from "@/components/ui/Button";
import { SectionMessage } from "@/components/ui/SectionMessage";
import { cn, formatToIDR, getFriendAvatarUrl } from "@/lib/utils";
import { mapBackendToFrontend, splitBillApi } from "@/lib/api/split-bills";
import { haptic } from "@/lib/utils/haptics";
import { toast } from "sonner";
import * as htmlToImage from "html-to-image";
import { SocialSplitLaterReceipt } from "./SocialSplitLaterReceipt";

interface BucketSettlementProps {
  receipts: BucketReceipt[];
  participants: string[];
  bucket: SplitLaterBucket;
}

interface SettlementItem {
  receiptName: string;
  itemName: string;
  share: number;
  method: "equal" | "prop";
  isAdditional: boolean;
}

interface PersonBalance {
  name: string;
  totalPaid: number; // Sum of receipts where they are payer
  totalOwed: number; // Sum of items assigned to them
  balance: number; // totalPaid - totalOwed (positive = receive, negative = pay)
  items: SettlementItem[];
}

interface SettlementInstruction {
  from: string;
  to: string;
  amount: number;
}

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

const SettlementSkeleton = () => (
  <div className="space-y-3 px-3 pb-3" aria-busy="true" aria-label="Memuat rangkuman">
    <div className={cn("h-44 rounded-md", PULSE)} />
    <div className={cn("h-12 rounded-sm", PULSE)} />
  </div>
);

const BADGES: Record<string, { icon: string; className: string }> = {
  "Si Paling Traktir": { icon: "💳", className: "bg-emerald-100 text-emerald-700" },
  "Si Paling Sultan": { icon: "👑", className: "bg-amber-100 text-amber-700" },
  "Si Paling Hemat": { icon: "🍃", className: "bg-blue-100 text-blue-700" },
};

/** One person: what they still pay or get, with their items per receipt behind a tap. */
const PersonBox = ({
  person,
  badge,
  isOpen,
  onToggle,
}: {
  person: PersonBalance;
  badge?: string;
  isOpen: boolean;
  onToggle: () => void;
}) => {
  // Shares are unrounded floats; under half a rupiah is settled
  const isSettled = Math.abs(person.balance) < 0.5;
  const isOwed = person.balance > 0;
  const canExpand = person.items.length > 0;
  const badgeStyle = badge ? BADGES[badge] : undefined;

  const itemsByReceipt = new Map<string, SettlementItem[]>();
  for (const item of person.items) {
    itemsByReceipt.set(item.receiptName, [...(itemsByReceipt.get(item.receiptName) ?? []), item]);
  }

  return (
    <div className="overflow-hidden rounded-md border border-slate-200/80 bg-white">
      <button
        type="button"
        onClick={() => canExpand && onToggle()}
        aria-expanded={canExpand ? isOpen : undefined}
        className={cn(
          "flex w-full items-center gap-3 px-3 py-3 text-left",
          canExpand && "cursor-pointer transition-colors hover:bg-slate-50 active:bg-slate-100",
        )}
      >
        <img
          src={getFriendAvatarUrl(person.name, 72)}
          alt=""
          className="h-10 w-10 shrink-0 rounded-full border border-slate-100 bg-white"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-foreground">{person.name}</span>
          {badgeStyle && (
            <span
              className={cn(
                "mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold",
                badgeStyle.className,
              )}
            >
              <span aria-hidden>{badgeStyle.icon}</span>
              {badge}
            </span>
          )}
        </span>
        {isSettled ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
            <Check className="h-3.5 w-3.5" aria-hidden />
            Lunas
          </span>
        ) : (
          <span className={cn("shrink-0 text-right", isOwed ? "text-emerald-600" : "text-destructive")}>
            <span className="block text-xs font-semibold">{isOwed ? "Akan terima" : "Harus bayar"}</span>
            <span className="block text-base font-bold tabular-nums">{formatToIDR(Math.abs(person.balance))}</span>
          </span>
        )}
        {canExpand && (
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              isOpen && "rotate-180",
            )}
            aria-hidden
          />
        )}
      </button>

      {canExpand && isOpen && (
        <div className="divide-y divide-dashed divide-slate-200 border-t border-dashed border-slate-200 px-3">
          {Array.from(itemsByReceipt, ([receiptName, items]) => (
            <div key={receiptName} className="space-y-2 py-2.5">
              <div className="flex items-center justify-between gap-3 text-sm font-semibold text-foreground">
                <span className="min-w-0 truncate">{receiptName}</span>
                <span className="shrink-0 tabular-nums">
                  {formatToIDR(items.reduce((sum, item) => sum + item.share, 0))}
                </span>
              </div>
              {items.map((item, idx) => (
                <div key={idx} className="flex items-start justify-between gap-3 text-xs">
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                    <span className="truncate text-muted-foreground">{item.itemName}</span>
                    {item.isAdditional && (
                      <SplitBadge type={item.method === "prop" ? "proportionally" : "equally"} />
                    )}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 font-medium tabular-nums",
                      item.share < 0 ? "text-emerald-600" : "text-foreground",
                    )}
                  >
                    {formatToIDR(item.share)}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 border-t border-slate-100 bg-slate-50/70">
        <div className="px-3 py-2">
          <p className="text-[11px] text-muted-foreground">Sudah bayar</p>
          <p className="text-sm font-medium text-foreground tabular-nums">{formatToIDR(person.totalPaid)}</p>
        </div>
        <div className="px-3 py-2 text-right">
          <p className="text-[11px] text-muted-foreground">Bagian dia</p>
          <p className="text-sm font-medium text-foreground tabular-nums">{formatToIDR(person.totalOwed)}</p>
        </div>
      </div>
    </div>
  );
};

type BillLookup = SavedBill | "notfound" | "failed";

async function lookUpBill(id: string): Promise<BillLookup> {
  try {
    const response = await splitBillApi.getById(id);
    const record = response.data?.record || response.record;
    return record ? mapBackendToFrontend(record) : "notfound";
  } catch (err) {
    const { status, message } = err as Error & { status?: number };
    const isGone = status === 404 || /tidak ditemukan|not found/i.test(message ?? "");
    return isGone ? "notfound" : "failed";
  }
}

export const BucketSettlement = ({
  receipts,
  participants,
  bucket,
}: BucketSettlementProps) => {
  const { savedBills: listedBills, paymentMethods, fetchBills, isLoading } = useWalletStore();
  const [expandedPeople, setExpandedPeople] = React.useState<
    Record<string, boolean>
  >({});
  const [isSharing, setIsSharing] = React.useState(false);
  const socialReceiptRef = React.useRef<HTMLDivElement>(null);

  // savedBills is only ever populated by fetchBills() (called elsewhere, e.g.
  // member sidebar mount) — a bill finalized via the split-later "Proses Struk"
  // flow never touches this store directly, so refresh it whenever this tab
  // is actually viewed instead of relying on a stale earlier fetch.
  const [isRefreshed, setIsRefreshed] = React.useState(false);
  React.useEffect(() => {
    fetchBills().finally(() => setIsRefreshed(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Copy a transfer amount as plain digits (what banking apps accept)
  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null);
  const copiedTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyAmount = async (idx: number, amount: number) => {
    try {
      await navigator.clipboard.writeText(String(amount));
    } catch {
      toast.error("Gagal menyalin nominal");
      return;
    }
    haptic();
    setCopiedIdx(idx);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopiedIdx(null), 2000);
  };

  const togglePerson = (name: string) => {
    setExpandedPeople((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const completedReceipts = receipts.filter((r) => r.status === "completed");

  // The bill list is only the recent history (one page, and a limited period on
  // the free plan), while a Split Later can be older. Whatever it doesn't hold
  // is fetched by id, like the split bill detail page does.
  const [lookups, setLookups] = React.useState<Record<string, BillLookup>>({});
  const savedBills = React.useMemo(
    () => [...listedBills, ...Object.values(lookups).filter((l): l is SavedBill => typeof l !== "string")],
    [listedBills, lookups],
  );
  const unlistedIds = completedReceipts
    .map((r) => r.splitBillId)
    .filter((id): id is string => !!id && !listedBills.some((bill) => bill.id === id));
  const pendingKey = isRefreshed && !isLoading ? unlistedIds.filter((id) => !lookups[id]).join(",") : "";

  React.useEffect(() => {
    if (!pendingKey) return;
    let cancelled = false;
    Promise.all(pendingKey.split(",").map(async (id) => [id, await lookUpBill(id)] as const)).then((found) => {
      if (!cancelled) setLookups((prev) => ({ ...prev, ...Object.fromEntries(found) }));
    });
    return () => {
      cancelled = true;
    };
  }, [pendingKey]);

  const hasFailed = unlistedIds.some((id) => lookups[id] === "failed");
  const retryFailed = () =>
    setLookups((prev) => Object.fromEntries(Object.entries(prev).filter(([, lookup]) => lookup !== "failed")));

  // Aggregate balances across all completed split bills in this bucket
  const balances = React.useMemo<PersonBalance[]>(() => {
    const balanceMap: Record<string, PersonBalance> = {};

    // Init all participants
    participants.forEach((name) => {
      balanceMap[name] = {
        name,
        totalPaid: 0,
        totalOwed: 0,
        balance: 0,
        items: [],
      };
    });

    completedReceipts.forEach((receipt) => {
      const bill = savedBills.find((b) => b.id === receipt.splitBillId);
      if (!bill) return;

      const receiptName =
        receipt.merchant || receipt.notes || `Struk #${receipt.id.slice(0, 4)}`;

      // Ensure any bill participants are tracked even if not in bucket participants
      bill.people.forEach((name) => {
        if (!balanceMap[name]) {
          balanceMap[name] = {
            name,
            totalPaid: 0,
            totalOwed: 0,
            balance: 0,
            items: [],
          };
        }
      });

      // Create a temporary sub-balance map for this bill to compute proportional splits accurately
      const billBaseSpent: Record<string, number> = {};
      bill.people.forEach((name) => {
        billBaseSpent[name] = 0;
      });

      // 1. Process Main Expenses
      bill.expenses.forEach((expense) => {
        const payer = expense.paidBy;
        const shareCount = expense.who.length;
        if (shareCount === 0) return;

        // Payer paid the full amount
        if (payer && balanceMap[payer]) {
          balanceMap[payer].totalPaid += expense.amount;
        }

        // Each person in who[] owes their share
        const share = expense.amount / shareCount;
        expense.who.forEach((name) => {
          if (balanceMap[name]) {
            balanceMap[name].totalOwed += share;
            balanceMap[name].items.push({
              receiptName,
              itemName: expense.item,
              share,
              method: "equal",
              isAdditional: false,
            });
          }
          billBaseSpent[name] = (billBaseSpent[name] || 0) + share;
        });
      });

      // 2. Process Additional Expenses (Tax, Service, etc.)
      if (bill.additionalExpenses) {
        bill.additionalExpenses.forEach((adx) => {
          // Add to paid amount for the person who paid (if specified)
          if (adx.paidBy && balanceMap[adx.paidBy]) {
            balanceMap[adx.paidBy].totalPaid += adx.amount;
          }

          if (adx.splitType === "proportionally") {
            // Calculate base subtotal of people involved in this specific additional expense
            const involvedBaseSubtotal = adx.who.reduce((acc, person) => {
              return acc + (billBaseSpent[person] || 0);
            }, 0);

            // Distribute proportionally based on baseSpent
            adx.who.forEach((person) => {
              if (balanceMap[person]) {
                if (involvedBaseSubtotal > 0) {
                  const personBaseSubtotal = billBaseSpent[person] || 0;
                  const proportionalShare =
                    (personBaseSubtotal / involvedBaseSubtotal) * adx.amount;
                  balanceMap[person].totalOwed += proportionalShare;
                  balanceMap[person].items.push({
                    receiptName,
                    itemName: adx.name,
                    share: proportionalShare,
                    method: "prop",
                    isAdditional: true,
                  });
                } else {
                  // Fallback to equal
                  const share = adx.amount / (adx.who.length || 1);
                  balanceMap[person].totalOwed += share;
                  balanceMap[person].items.push({
                    receiptName,
                    itemName: adx.name,
                    share,
                    method: "equal",
                    isAdditional: true,
                  });
                }
              }
            });
          } else {
            // Distribute equally
            const share = adx.amount / (adx.who.length || 1);
            adx.who.forEach((person) => {
              if (balanceMap[person]) {
                balanceMap[person].totalOwed += share;
                balanceMap[person].items.push({
                  receiptName,
                  itemName: adx.name,
                  share,
                  method: "equal",
                  isAdditional: true,
                });
              }
            });
          }
        });
      }
    });

    // Calculate net balance
    Object.values(balanceMap).forEach((p) => {
      p.balance = p.totalPaid - p.totalOwed;
    });

    return Object.values(balanceMap);
  }, [completedReceipts, savedBills, participants]);

  // Generate minimal settlement instructions (who pays whom)
  const settlements = React.useMemo<SettlementInstruction[]>(() => {
    const debtors = balances
      .filter((p) => p.balance < -0.01)
      .map((p) => ({ name: p.name, amount: Math.abs(p.balance) }))
      .sort((a, b) => b.amount - a.amount);

    const creditors = balances
      .filter((p) => p.balance > 0.01)
      .map((p) => ({ name: p.name, amount: p.balance }))
      .sort((a, b) => b.amount - a.amount);

    const instructions: SettlementInstruction[] = [];
    const d = debtors.map((x) => ({ ...x }));
    const c = creditors.map((x) => ({ ...x }));

    let di = 0,
      ci = 0;
    while (di < d.length && ci < c.length) {
      const pay = Math.min(d[di].amount, c[ci].amount);
      if (pay > 0.01) {
        instructions.push({
          from: d[di].name,
          to: c[ci].name,
          amount: Math.round(pay),
        });
      }
      d[di].amount -= pay;
      c[ci].amount -= pay;
      if (d[di].amount < 0.01) di++;
      if (c[ci].amount < 0.01) ci++;
    }

    return instructions;
  }, [balances]);

  const totalSpend = completedReceipts.reduce(
    (sum, r) => sum + (r.totalAmount || 0),
    0,
  );

  const badges = React.useMemo<Record<string, string[]>>(() => {
    const badgeMap: Record<string, string[]> = {};
    participants.forEach((name) => {
      badgeMap[name] = [];
    });

    if (balances.length >= 2) {
      const activeSpenders = balances
        .filter((b) => b.totalOwed > 0.1)
        .sort((a, b) => b.totalOwed - a.totalOwed);

      if (activeSpenders.length > 0) {
        // 1. Si Paling Traktir (Paid the most overall)
        const topPayer = [...activeSpenders].sort((a, b) => b.totalPaid - a.totalPaid)[0];
        if (topPayer && topPayer.totalPaid > 0.01) {
          badgeMap[topPayer.name] = ["Si Paling Traktir"];
        }

        // 2. Si Paling Sultan (Spent the most overall)
        const topSpender = activeSpenders[0];
        if (topSpender) {
          if (!badgeMap[topSpender.name]) {
            badgeMap[topSpender.name] = [];
          }
          if (badgeMap[topSpender.name].length === 0) {
            badgeMap[topSpender.name].push("Si Paling Sultan");
          }
        }

        // 3. Si Paling Hemat (Spent the least overall but active)
        const potentialLowestSpenders = [...activeSpenders].reverse();
        const lowestSpenderCandidate = potentialLowestSpenders.find(
          (s) => s.name !== topSpender?.name && (!badgeMap[s.name] || badgeMap[s.name].length === 0)
        );

        if (lowestSpenderCandidate && activeSpenders.length >= 2) {
          if (!badgeMap[lowestSpenderCandidate.name]) {
            badgeMap[lowestSpenderCandidate.name] = [];
          }
          badgeMap[lowestSpenderCandidate.name].push("Si Paling Hemat");
        }
      }
    }

    return badgeMap;
  }, [balances, participants]);

  const handleShareSocial = async () => {
    if (!socialReceiptRef.current) return;

    setIsSharing(true);
    const toastId = toast.loading("Lagi bikin gambar rangkuman...");

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const dataUrl = await htmlToImage.toPng(socialReceiptRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      const fileName = `SplitLater-${bucket.title?.replace(/\s+/g, "-") || "Summary"}-${Date.now()}.png`;
      const caption = `💸 Settlement Rangkuman untuk "${bucket.emoji || "✈️"} ${bucket.title || "Trip Kami"}"!\n\nTotal pengeluaran trip ini ${formatToIDR(totalSpend)}.\n\nPowered by www.splitbill.my.id`;

      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        navigator.canShare
      ) {
        try {
          const res = await fetch(dataUrl);
          const blob = await res.blob();
          const file = new File([blob], fileName, { type: "image/png" });

          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: bucket.title || "Split Later Settlement",
              text: caption,
            });
            toast.success("Gambar dibagikan", { id: toastId });
            return;
          }
        } catch (shareErr) {
          console.warn(
            "Native share failed, falling back to download:",
            shareErr,
          );
        }
      }

      // Fallback: Download behavior
      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();

      toast.success("Gambar tersimpan, tinggal dibagikan", {
        id: toastId,
      });
    } catch (err) {
      console.error("Sharing failed:", err);
      toast.error("Gagal bikin gambar, coba lagi", { id: toastId });
    } finally {
      setIsSharing(false);
    }
  };

  if (completedReceipts.length === 0) {
    return (
      <div>
        <SectionMessage
          illustration={<EmptyReceiptSpot className="h-24 w-24" />}
          title="Belum ada yang dihitung"
          description="Split struknya dulu, nanti di sini kelihatan siapa bayar ke siapa."
        />
      </div>
    );
  }

  // The numbers come from the split bills made from each receipt. Without one of
  // those, the totals would be wrong, so never present them as settled.
  const missingCount = completedReceipts.filter(
    (receipt) => !savedBills.some((bill) => bill.id === receipt.splitBillId),
  ).length;

  if (unlistedIds.some((id) => !lookups[id])) return <SettlementSkeleton />;

  if (missingCount > 0 && (hasFailed || missingCount === completedReceipts.length)) {
    return (
      <div>
        <SectionMessage
          illustration={<BillNotFoundSpot className="h-24 w-24" />}
          title={hasFailed ? "Gagal memuat rangkuman" : "Split bill-nya gak ketemu"}
          description={
            hasFailed
              ? "Cek koneksi internet kamu, lalu coba lagi."
              : "Split bill dari struk ini mungkin udah dihapus, jadi gak bisa dihitung."
          }
          action={
            hasFailed && (
              <Button
                variant="outline"
                onClick={retryFailed}
                className="border-slate-200 text-primary shadow-none"
              >
                Coba lagi
              </Button>
            )
          }
        />
      </div>
    );
  }

  const involved = balances.filter((person) => person.totalPaid > 0 || person.totalOwed > 0);

  return (
    <>
      {missingCount > 0 && (
        <p className="mx-3 mb-3 rounded-sm bg-amber-100/70 px-3 py-2.5 text-xs text-amber-900">
          {missingCount} struk gak ikut dihitung karena split bill-nya gak ketemu.
        </p>
      )}

      {/* Who pays whom, and the picture to send them */}
      <div className="space-y-3 px-3 pb-4">
        {settlements.length > 0 ? (
          <div className="space-y-3 rounded-md bg-gradient-to-br from-primary to-blue-600 p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">
                <TransferMiniIcon className="h-6 w-6" hue="blue" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-white">Instruksi transfer</h2>
                <p className="text-sm font-medium text-white">
                  {settlements.length} transfer dari {completedReceipts.length - missingCount} struk
                </p>
              </div>
            </div>
            <ul className="grid gap-2">
              {settlements.map((s, idx) => (
                <li key={`${s.from}-${s.to}`} className="flex items-center gap-3 rounded-md bg-white px-3 py-2.5">
                  <img
                    src={getFriendAvatarUrl(s.from, 72)}
                    alt=""
                    className="h-9 w-9 shrink-0 rounded-full border border-slate-100 bg-white"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">{s.from}</p>
                    <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                      <ArrowRight className="h-3 w-3 shrink-0" aria-hidden />
                      ke
                      <img
                        src={getFriendAvatarUrl(s.to, 40)}
                        alt=""
                        className="h-4 w-4 shrink-0 rounded-full bg-white"
                      />
                      <span className="truncate font-semibold text-foreground/80">{s.to}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyAmount(idx, s.amount)}
                    aria-label={`Salin nominal ${formatToIDR(s.amount)}`}
                    className="flex shrink-0 cursor-pointer flex-col items-end rounded-md px-1.5 py-0.5 transition-colors hover:bg-primary/5 active:scale-95"
                  >
                    <span className="text-base font-bold text-primary tabular-nums">{formatToIDR(s.amount)}</span>
                    <span
                      className={cn(
                        "flex items-center gap-0.5 text-[11px] font-semibold",
                        copiedIdx === idx ? "text-emerald-600" : "text-muted-foreground",
                      )}
                    >
                      {copiedIdx === idx ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedIdx === idx ? "Tersalin" : "Salin nominal"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex items-center gap-3 p-1">
            <CheckMiniIcon className="h-9 w-9 shrink-0" hue="green" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-foreground">Semua udah pas</h2>
              <p className="text-xs text-muted-foreground">Gak ada yang perlu transfer ke siapa pun.</p>
            </div>
          </div>
        )}
        <Button onClick={handleShareSocial} loading={isSharing} className="h-12 w-full gap-2 font-bold shadow-none">
          {!isSharing && <Share2 className="h-4 w-4" aria-hidden />}
          {isSharing ? "Menyiapkan gambar..." : "Bagikan rangkuman"}
        </Button>
      </div>

      <div className="space-y-3 border-t border-slate-100 px-3 pb-3 pt-4">
        <h2 className="px-1 text-base font-bold text-foreground">Rincian per orang</h2>
        <div className="grid gap-2">
          {involved.map((person) => (
            <PersonBox
              key={person.name}
              person={person}
              badge={badges[person.name]?.[0]}
              isOpen={!!expandedPeople[person.name]}
              onToggle={() => togglePerson(person.name)}
            />
          ))}
        </div>
      </div>

      {/* Off-screen, only to be captured as an image */}
      <div className="pointer-events-none fixed -left-[2000px] top-0" aria-hidden>
        <SocialSplitLaterReceipt
          ref={socialReceiptRef}
          bucket={bucket}
          receipts={receipts}
          balances={balances}
          settlements={settlements}
          badges={badges}
          paymentMethods={paymentMethods}
        />
      </div>
    </>
  );
};
