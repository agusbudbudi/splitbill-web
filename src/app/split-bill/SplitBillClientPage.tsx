"use client";

import React, { Suspense, useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { PeopleList } from "@/components/splitbill/PeopleList";
import { ManualInputForm } from "@/components/splitbill/ManualInputForm";
import { AIScanPromoBanner } from "@/components/splitbill/AIScanPromoBanner";
import { ExpenseList } from "@/components/splitbill/ExpenseList";
import { AdditionalExpenses } from "@/components/splitbill/AdditionalExpenses";
import { StepperV2 } from "@/components/splitbill/StepperV2";
import { CardContent } from "@/components/ui/Card";
import {
  FLAT_BACKDROP,
  FLAT_GAP,
  FlatSectionsProvider,
  SectionCard,
} from "@/components/ui/SectionCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { haptic } from "@/lib/utils/haptics";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { ReceiptMismatchSpot } from "@/components/illustrations/spot/ReceiptMismatchSpot";
import { NoFriendsSpot } from "@/components/illustrations/spot/NoFriendsSpot";
import { SavedBillSpot } from "@/components/illustrations/spot/SavedBillSpot";
import { AIScanFormSkeleton } from "@/components/splitbill/AIScanFormSkeleton";
import { FriendsMiniIcon, ManualInputMiniIcon, ReceiptItemsMiniIcon, ScanAiMiniIcon, WalletMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { isIncomplete } from "@/components/splitbill/IncompleteBadge";
import { revealRow } from "@/lib/utils/revealRow";
import { SplitBillShell } from "./SplitBillShell";
import { SaveToShareBanner } from "@/components/splitbill/SaveToShareBanner";
import { BillSummarySkeleton } from "@/components/splitbill/BillSummarySkeleton";
import { useSplitBillStore } from "@/store/useSplitBillStore";
import { useSplitBillChatStore } from "@/store/useSplitBillChatStore";
import { useSplitLaterStore } from "@/store/useSplitLaterStore";
import { useWalletStore, type PaymentMethod } from "@/store/useWalletStore";
import { useBillCalculations } from "@/hooks/useBillCalculations";
import { getBillIssue, type BillIssue } from "@/lib/utils/validateBill";
import { WalletSelectionCard } from "@/components/wallet/WalletSelectionCard";
import { draftApi, splitBillApi, mapFrontendToBackend, receiptImageApi, parseDataUrlImages } from "@/lib/api/split-bills";
import {
  Users,
  ReceiptText,
  PenLine,
  CheckSquare,
  Plus,
  ChevronRight,
  Eye,
  CheckCircle2,
  Home,
  CircleHelp,
  Pencil,
  Share2,
  Calendar,
  Info,
} from "lucide-react";
import { cn, formatToIDR, getDefaultActivityName, getFriendAvatarUrl } from "@/lib/utils";
import { BottomSheet } from "@/components/ui/BottomSheet";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { suggestEmoji } from "@/lib/emojiUtils";
import { toast } from "sonner";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import type { TutorialStep } from "@/components/onboarding/TutorialOverlay";
import { useAuthStore } from "@/lib/stores/authStore";
import { useAIScanQuotaExhausted } from "@/hooks/useAIScanQuotaExhausted";
import { trackSplitBill, trackSocial, trackWallet } from "@/lib/gtag";
import { useUIStore } from "@/lib/stores/uiStore";
import { getRandomAdCampaign, type AdCampaign } from "@/lib/ads/adsConfig";
import { AIScanQuotaBanner } from "@/components/ui/AIScanQuotaBanner";
import { AgentBillyEntryCard } from "@/components/splitbill/chat/ChatAgentEntryCard";

const toStep3DraftUpdate = (payload: ReturnType<typeof mapFrontendToBackend>) => ({
  last_step: "STEP_3" as const,
  activityName: payload.activityName,
  occurredAt: payload.occurredAt,
  participants: payload.participants,
  expenses: payload.expenses,
  additionalExpenses: payload.additionalExpenses,
  paymentMethodIds: payload.paymentMethodIds,
  paymentMethodSnapshots: payload.paymentMethodSnapshots,
  summary: payload.summary,
});

// Experiment: "Siap dihitung" ticket card on step 3 is hidden. Set to true to restore it.
const SHOW_STEP3_TICKET_CARD = false;

// Not needed for the first paint (later steps, modals, sheets, chat, ads):
// load them after hydration so they don't delay the initial render (LCP).
// (next/dynamic needs the options inline.) `loading: () => null` keeps next/dynamic from suspending to the page's
// <Suspense> fallback and blanking the wizard while a chunk loads.
const AIScanForm = dynamic(() => import("@/components/splitbill/AIScanForm").then((m) => m.AIScanForm), { ssr: false, loading: () => <AIScanFormSkeleton /> });
const BillSummary = dynamic(() => import("@/components/splitbill/BillSummary").then((m) => m.BillSummary), { ssr: false, loading: () => <BillSummarySkeleton /> });
const VisualReceiptPreview = dynamic(() => import("@/components/splitbill/VisualReceiptPreview").then((m) => m.VisualReceiptPreview), { ssr: false, loading: () => null });
const AddPaymentMethodBottomSheet = dynamic(() => import("@/components/wallet/AddPaymentMethodBottomSheet").then((m) => m.AddPaymentMethodBottomSheet), { ssr: false, loading: () => null });
const SuccessSection = dynamic(() => import("@/components/ui/SuccessSection").then((m) => m.SuccessSection), { ssr: false, loading: () => null });
const TutorialOverlay = dynamic(() => import("@/components/onboarding/TutorialOverlay").then((m) => m.TutorialOverlay), { ssr: false, loading: () => null });
const AuthModal = dynamic(() => import("@/components/auth/AuthModal").then((m) => m.AuthModal), { ssr: false, loading: () => null });
const DropOffSurveyBottomSheet = dynamic(() => import("@/components/splitbill/DropOffSurveyBottomSheet").then((m) => m.DropOffSurveyBottomSheet), { ssr: false, loading: () => null });
const InterstitialAdModal = dynamic(() => import("@/components/ads/InterstitialAdModal").then((m) => m.InterstitialAdModal), { ssr: false, loading: () => null });
const ChatRoom = dynamic(() => import("@/components/splitbill/chat/ChatRoom").then((m) => m.ChatRoom), { ssr: false, loading: () => null });

// Input-method tab icons (sb-mini-scan-ai / sb-mini-manual-input) with their hues.
const ScanAiTabIcon = ({ className }: { className?: string }) => (
  <ScanAiMiniIcon className={className} hue="violet" />
);
const ManualTabIcon = ({ className }: { className?: string }) => (
  <ManualInputMiniIcon className={className} hue="blue" />
);
// Tutorial step icons (sb-mini-friends / sb-mini-wallet); step 2 reuses ScanAiTabIcon
const FriendsTutorialIcon = ({ className }: { className?: string }) => (
  <FriendsMiniIcon className={className} hue="blue" />
);
const WalletTutorialIcon = ({ className }: { className?: string }) => (
  <WalletMiniIcon className={className} hue="blue" />
);

// Agent Billy entry card on step 2 is hidden for now; the FAB covers chat entry.
const SHOW_AGENT_BILLY_ENTRY_CARD = false;

/**
 * Scroll to the first item or extra cost that still needs a payer/split and
 * flash it, so "Atur N item lagi" leads straight to the work left.
 */
const revealFirstIncompleteRow = () =>
  revealRow(document.querySelector<HTMLElement>("[data-incomplete]"), { color: "#fde68a", flashes: 2 });

// Each step's title lives in the header; the page itself starts with the form.
const STEP_TITLES: Record<number, string> = {
  1: "Siapa aja nih?",
  2: "Input Pengeluaran",
  3: "Langkah terakhir",
  4: "Beres!",
};

const SplitBillContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const step = parseInt(searchParams.get("step") || "1");

  // Slide the step in from the side it came from: right when advancing, left
  // when going back. Stored-previous-value pattern so it settles in one render.
  const [renderedStep, setRenderedStep] = useState(step);
  const [stepDirection, setStepDirection] = useState<"forward" | "back">("forward");
  if (step !== renderedStep) {
    setRenderedStep(step);
    setStepDirection(step > renderedStep ? "forward" : "back");
  }
  const stepEnterClass = cn(
    "animate-in fade-in duration-300 motion-reduce:animate-none",
    stepDirection === "forward" ? "slide-in-from-right-4" : "slide-in-from-left-4",
  );

  // Native feel: no rubber-band bounce exposing a blank page behind the wizard,
  // and no scroll anchoring: when a section grows open (e.g. the extra-cost
  // form), the page must stay put instead of the browser scrolling to keep
  // some element further down in place.
  useEffect(() => {
    const root = document.documentElement;
    const previousOverscroll = root.style.overscrollBehaviorY;
    const previousAnchor = root.style.overflowAnchor;
    root.style.overscrollBehaviorY = "none";
    root.style.overflowAnchor = "none";
    return () => {
      root.style.overscrollBehaviorY = previousOverscroll;
      root.style.overflowAnchor = previousAnchor;
    };
  }, []);
  const {
    people,
    expenses,
    additionalExpenses,
    activityName,
    setActivityName,
    selectedPaymentMethodIds,
    setSelectedPaymentMethodIds,
    togglePaymentMethodSelection,
    clearDraftAfterFinalize,
    setPeople,
    setSource,
    clearSource,
    sourceBucketId,
    sourceReceiptId,
    scannedReceipts,
  } = useSplitBillStore();

  useEffect(() => {
    if (searchParams.get("agent") === "billy") {
      useSplitBillChatStore.getState().openChat();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const source = searchParams.get("source");
    const bucketId = searchParams.get("bucketId");
    const receiptId = searchParams.get("receiptId");
    const participantsJson = searchParams.get("participants");

    if (source === "split-later" && bucketId && receiptId) {
      setSource(bucketId, receiptId);

      if (participantsJson) {
        try {
          const parsed = JSON.parse(decodeURIComponent(participantsJson));
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPeople(parsed);
          }
        } catch (e) {
          console.error("Failed to parse participants from searchParams", e);
        }
      }
    } else if (step === 1) {
      // Only clear stale sourceBucketId when landing fresh on the wizard's
      // entry step — step transitions (step=2 -> 3 -> 4) drop the `source`
      // query param too, but that's not a new/unrelated session starting.
      clearSource();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const unassignedCount = expenses.filter(
    isIncomplete,
  ).length;
  const unassignedAdxCount = additionalExpenses.filter(
    isIncomplete,
  ).length;
  const incompleteRowCount = unassignedCount + unassignedAdxCount;

  const { paymentMethods, saveBill } = useWalletStore();
  // Selected wallets first. Ordered when the wallet list or step changes, not on
  // every toggle, so a card never jumps out from under the user's finger.
  const orderedPaymentMethods = useMemo(
    () =>
      [...paymentMethods].sort(
        (a, b) =>
          Number(selectedPaymentMethodIds.includes(b.id)) - Number(selectedPaymentMethodIds.includes(a.id)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paymentMethods, step],
  );
  const calculationResult = useBillCalculations();
  const { totalSpent } = calculationResult;

  const [activeTab, setActiveTab] = useState<"ai" | "manual">("ai");
  const [isAIBannerDismissed, setIsAIBannerDismissed] = useState(false);
  const [isAddWalletOpen, setIsAddWalletOpen] = useState(false);
  const openAddWallet = () => {
    setIsAddWalletOpen(true);
    trackWallet.addMethodInitiate();
  };
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAIScanAuthModal, setShowAIScanAuthModal] = useState(false);
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);
  const [showTotalMismatchModal, setShowTotalMismatchModal] = useState(false);
  const [totalMismatchInfo, setTotalMismatchInfo] = useState<{
    scanTotal: number;
    addedTotal: number;
  } | null>(null);
  const [surveyTriggerStep, setSurveyTriggerStep] = useState<number>(1);
  const [showAdModal, setShowAdModal] = useState(false);
  const [currentAd, setCurrentAd] = useState<AdCampaign | null>(null);
  const [adPlacement, setAdPlacement] = useState("wizard_step3_to_4");
  const [onAdFinishedCallback, setOnAdFinishedCallback] = useState<(() => void) | null>(null);

  const [isFinalizing, setIsFinalizing] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const isFinalizingRef = useRef(false);
  const isCreatingDraftRef = useRef(false);

  const hasSeenTutorial = useOnboardingStore((state) => state.hasSeenTutorial);
  const setHasSeenTutorial = useOnboardingStore(
    (state) => state.setHasSeenTutorial,
  );
  const _hasHydrated = useOnboardingStore((state) => state._hasHydrated);

  // Tutorial is opened on demand from the "?" button in the header and only
  // covers the current step. It used to auto-open for first-time visitors,
  // which made its popup the page's LCP element (~7s on mobile).
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  useEffect(() => {
    if (step === 1) {
      trackSplitBill.start();
    }
    // bill_input_method is sent only when the user switches tabs (see the tab
    // onChange). Firing it here for the default tab logged every visitor as "ai".
    // The overall AI vs manual split comes from input_method on step 3's
    // bill_step_completed instead.
    if (step === 3 && activityName) {
      trackSplitBill.autofillView(activityName);
    }
  }, [step]);

  const tutorialSteps: TutorialStep[] = [
    {
      id: "step-people",
      targetId: "onboarding-people-list",
      title: "Tambah teman",
      icon: FriendsTutorialIcon,
      content:
        "Ketik nama teman yang ikut patungan, atau pilih dari Teman Tersimpan. Minimal 2 orang.",
      position: "bottom",
    },
    {
      id: "step-input",
      targetId: "onboarding-input-method",
      title: "Masukkan item",
      icon: ScanAiTabIcon,
      content:
        "Pilih Scan AI buat foto struk, item langsung terisi. Atau Input Manual. Lalu atur siapa yang bayar dan siapa ikut di tiap item.",
      position: "bottom",
    },
    {
      id: "step-payment",
      targetId: "onboarding-payment-methods",
      title: "Dompet penerima",
      icon: WalletTutorialIcon,
      content:
        "Pilih rekening atau e-wallet tujuan transfer teman. Bisa lebih dari satu.",
      position: "top",
    },
  ];

  // tutorialSteps[i] belongs to wizard step i + 1; step 4 has none.
  const currentTutorialStep = tutorialSteps[step - 1];

  const openTutorial = () => setIsTutorialOpen(true);

  // Mark as seen on close, not on open: hides the header hint dot afterwards.
  const closeTutorial = () => {
    setIsTutorialOpen(false);
    setHasSeenTutorial(true);
  };

  const completeTutorial = () => {
    closeTutorial();
    trackSocial.tutorialComplete();
  };

  // Initialize from search params to handle back navigation
  const [isSaved, setIsSaved] = useState(searchParams.get("saved") === "true");
  const [lastSavedId, setLastSavedId] = useState<string | null>(
    searchParams.get("id"),
  );

  // Entry guards for steps 2-4 (e.g. a shared ?step=4 link, or a step
  // reached with missing data). Each sends the user back to the step that
  // fixes it, and can't be dismissed:
  //   - "friends": fewer than 2 people (steps 2-4) -> step 1
  //   - "total":   assigned bill total is 0 or less (steps 3-4) -> step 2
  //   - "incomplete": total is fine but a row still misses who shares it or
  //     who paid, the same isIncomplete rule step 2's Lanjut checks (steps 3-4) -> step 2
  // Not on the step 4 success card (isSaved): saving clears the draft on
  // purpose, and that card reads from its own snapshot.
  // Checked once per visit to the step, after the persisted store has loaded,
  // so a returning user with a complete draft never sees it flash.
  const [isGuardOpen, setIsGuardOpen] = useState(false);
  // Kept after closing so the sheet's content stays put while it animates out
  const [guardKind, setGuardKind] = useState<BillIssue>("friends");
  const guardCheckedStepRef = useRef<number | null>(null);
  // The step whose guard check has run (state, not the ref, so the step 4 ad
  // effect below re-runs once the check is done)
  const [guardResolvedStep, setGuardResolvedStep] = useState<number | null>(null);
  useEffect(() => {
    const isGuardedStep = step === 2 || step === 3 || (step === 4 && !isSaved);
    if (!isGuardedStep) {
      guardCheckedStepRef.current = null;
      setGuardResolvedStep(null);
      setIsGuardOpen(false);
      return;
    }
    if (guardCheckedStepRef.current === step) return;
    const check = () => {
      guardCheckedStepRef.current = step;
      // Shared with every save path (see validateBill). Step 2 is where items
      // get added, so only the friends check applies there.
      const issue = getBillIssue(useSplitBillStore.getState());
      const kind = step === 2 && issue !== "friends" ? null : issue;
      setGuardResolvedStep(step);
      if (!kind) {
        setIsGuardOpen(false);
        return;
      }
      setGuardKind(kind);
      setIsGuardOpen(true);
      trackSplitBill.validationError(
        step,
        kind === "friends"
          ? `Guard step ${step}: belum ada teman`
          : kind === "total"
            ? `Guard step ${step}: total 0 atau minus`
            : `Guard step ${step}: item belum lengkap`,
      );
    };
    if (useSplitBillStore.persist.hasHydrated()) {
      check();
      return;
    }
    return useSplitBillStore.persist.onFinishHydration(check);
  }, [step, isSaved]);

  // Copy for the entry guard sheet (set by the guard effect above)
  const guardCopy = (() => {
    if (guardKind === "friends") {
      return {
        title: "Tambahin teman dulu, ya",
        description:
          people.length === 0
            ? "Belum ada teman di split bill ini. Tambah minimal 2 orang dulu, baru bisa isi item dan bagi tagihannya."
            : `Split bill butuh minimal 2 orang. Sekarang baru ${people.length}, tambah 1 lagi dulu, ya.`,
        cta: "Tambah teman",
        href: "/split-bill?step=1",
      };
    }
    if (guardKind === "incomplete") {
      return {
        title: "Ada item yang belum lengkap",
        description: `${incompleteRowCount} item belum ditentukan siapa yang ikut atau siapa yang bayar. Lengkapi dulu yang ditandai kuning, baru hasilnya bisa dihitung.`,
        cta: "Lengkapi item",
        href: "/split-bill?step=2",
      };
    }
    return {
      title: totalSpent < 0 ? "Total tagihannya minus" : "Total tagihannya masih Rp0",
      description:
        expenses.length > 0 && totalSpent === 0
          ? "Item-nya udah ada, tapi belum dibagi ke siapa pun, jadi totalnya masih Rp0. Pilih siapa aja yang ikut di tiap item dulu, ya."
          : "Total item dan biaya tambahan harus lebih dari Rp0, gak bisa nol atau minus. Tambah item atau cek lagi nominal diskonnya.",
      cta: "Cek item",
      href: "/split-bill?step=2",
    };
  })();
  // Snapshot of the just-saved bill, since clearDraftAfterFinalize() wipes
  // the store — without this, hitting back to this success card renders zeros.
  const [savedSummary, setSavedSummary] = useState<{
    id: string;
    activityName: string;
    totalSpent: number;
    peopleCount: number;
  } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = sessionStorage.getItem("splitbill_success_summary");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed.id === searchParams.get("id") ? parsed : null;
    } catch {
      return null;
    }
  });

  const { isAuthenticated, user } = useAuthStore();
  const isScanQuotaExhausted = useAIScanQuotaExhausted();
  const isVip = user?.subscriptionStatus === "active";
  // Auth has finished loading, so isVip is final (a VIP must not get an ad
  // while their profile is still loading)
  const isAuthReady = useAuthStore((state) => state.isInitialized && !state.isLoading);
  const hasSeenResultAd = useSplitBillStore((state) => state.hasSeenResultAd);

  // Opening ?step=4 directly skips the step 3 -> 4 ad. Show it here instead,
  // once per visit, when: not VIP, not on the saved success card, the entry
  // guard passed (no guard sheet), and this bill hasn't shown the ad yet.
  // Closing it just stays on step 4.
  const directResultAdCheckedRef = useRef(false);
  useEffect(() => {
    if (step !== 4 || isSaved) {
      directResultAdCheckedRef.current = false;
      return;
    }
    if (directResultAdCheckedRef.current) return;
    if (guardResolvedStep !== 4 || isGuardOpen || !isAuthReady || showAdModal) return;
    directResultAdCheckedRef.current = true;
    if (isVip || useSplitBillStore.getState().hasSeenResultAd) return;
    let cancelled = false;
    getRandomAdCampaign().then((selectedAd) => {
      if (cancelled) return;
      setCurrentAd(selectedAd);
      setOnAdFinishedCallback(null);
      setAdPlacement("wizard_step4_direct");
      setShowAdModal(true);
    });
    return () => {
      cancelled = true;
    };
  }, [step, isSaved, guardResolvedStep, isGuardOpen, isAuthReady, isVip, showAdModal]);
  const { isPWABannerVisible } = useUIStore();

  // Keyed on the ?tab= value, not the searchParams object: any history change
  // (back button, the scan modal closing its history entry) makes a new object
  // and used to flip the user's chosen tab back to "ai".
  const tabParam = searchParams.get("tab");
  useEffect(() => {
    if (tabParam === "ai" || tabParam === "manual") {
      setActiveTab(tabParam);
    } else {
      setActiveTab("ai");
    }
  }, [tabParam]);

  const triggerConfetti = async () => {
    const { default: confetti } = await import("canvas-confetti");
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };

    const randomInRange = (min: number, max: number) =>
      Math.random() * (max - min) + min;

    const interval: ReturnType<typeof setInterval> = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // since particles fall down, start a bit higher than random
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ["#7c3aed", "#a78bfa", "#ddd6fe"],
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ["#7c3aed", "#a78bfa", "#ddd6fe"],
      });
    }, 250);
  };

  // Save/update draft function (with 403 ownership-conflict retry)
  const saveDraft = async (isRetry = false): Promise<void> => {
    try {
      const { draftId, setDraftId, clearDraftId } = useSplitBillStore.getState();
      const backendParticipants = people.map(p => ({ id: p, name: p }));

      if (step === 1) {
        // Create draft if not exists, or update if exists
        if (!draftId) {
          if (isCreatingDraftRef.current) return;
          isCreatingDraftRef.current = true;
          try {
            const response = await draftApi.create({
              participants: backendParticipants,
            });
            if (response.success && response.draft?.id) {
              setDraftId(response.draft.id);
            }
          } finally {
            isCreatingDraftRef.current = false;
          }
        } else {
          await draftApi.update(draftId, {
            last_step: "STEP_1",
            participants: backendParticipants,
          });
        }
      } else if (step === 2) {
        // Fetch the absolute latest draftId from the store right before checking
        const { draftId: latestDraftId } = useSplitBillStore.getState();
        let activeDraftId = latestDraftId;

        if (!activeDraftId) {
          if (isCreatingDraftRef.current) return;
          isCreatingDraftRef.current = true;
          try {
            const response = await draftApi.create({
              participants: backendParticipants,
            });
            if (response.success && response.draft?.id) {
              activeDraftId = response.draft.id;
              setDraftId(activeDraftId);
            }
          } finally {
            isCreatingDraftRef.current = false;
          }
        }

        if (activeDraftId) {
          // Prepare backend format for expenses
          const backendExpenses = expenses.map(exp => ({
            id: exp.id,
            description: exp.item,
            amount: exp.amount,
            paidBy: exp.paidBy,
            participants: exp.who,
            createdAt: Date.now(),
          }));
          const backendAdditionalExpenses = additionalExpenses.map(adx => ({
            id: adx.id,
            description: adx.name,
            amount: adx.amount,
            paidBy: adx.paidBy,
            participants: adx.who,
            splitType: adx.splitType,
            createdAt: Date.now(),
          }));
          await draftApi.update(activeDraftId, {
            last_step: "STEP_2",
            expenses: backendExpenses,
            additionalExpenses: backendAdditionalExpenses,
            participants: backendParticipants,
          });

          // Upload any receipt photos scanned so far, tied to this draft.
          // Non-blocking: image storage is supplementary, so a failure here
          // must never stop the user from advancing to Step 3.
          const { scannedReceiptImages, clearScannedReceiptImages, addUploadedReceiptImages } =
            useSplitBillStore.getState();
          if (scannedReceiptImages.length > 0) {
            const imagesPayload = parseDataUrlImages(scannedReceiptImages);
            if (imagesPayload.length > 0) {
              try {
                const uploadRes = await receiptImageApi.upload(activeDraftId, imagesPayload);
                if (uploadRes.success && Array.isArray(uploadRes.images)) {
                  addUploadedReceiptImages(uploadRes.images);
                }
                clearScannedReceiptImages();
              } catch (uploadErr) {
                console.error("Failed to upload receipt images:", uploadErr);
              }
            }
          }
        }
      } else if (step === 3) {
        let activeDraftId = draftId;
        if (!activeDraftId) {
          if (isCreatingDraftRef.current) return;
          isCreatingDraftRef.current = true;
          try {
            const response = await draftApi.create({
              participants: backendParticipants,
            });
            if (response.success && response.draft?.id) {
              activeDraftId = response.draft.id;
              setDraftId(activeDraftId);
            }
          } finally {
            isCreatingDraftRef.current = false;
          }
        }

        if (activeDraftId) {
          // Fully serialize draft using mapFrontendToBackend mapping logic
          const payload = mapFrontendToBackend(
            {
              activityName: activityName.trim() || getDefaultActivityName(),
              totalAmount: totalSpent,
              people,
              expenses,
              additionalExpenses,
              selectedPaymentMethodIds,
            },
            calculationResult,
            paymentMethods
          );

          await draftApi.update(activeDraftId, toStep3DraftUpdate(payload));
        }
      }
    } catch (err: unknown) {
      // Ownership conflict: a guest draft created before login can't be
      // updated once authenticated. Match on 403 OR the backend message
      // (status code may vary), clear the stale draftId, and retry once –
      // a fresh draft is then created under the current user.
      // Draft-gone (404): the draft row was deleted server-side (e.g. manual
      // cleanup of stale STEP_1-only drafts). Treat the same way as an
      // ownership conflict — drop the dead ID and let the retry create a
      // fresh draft, so the user's flow is never blocked by a missing row.
      const status = (err as { status?: number })?.status ?? (err as { response?: { status?: number } })?.response?.status;
      const message = (err as { message?: string })?.message ?? "";
      const isOwnershipConflict =
        status === 403 || /tidak memiliki akses/i.test(message);
      const isDraftGone =
        status === 404 || /draft.*tidak ditemukan/i.test(message);
      if ((isOwnershipConflict || isDraftGone) && !isRetry) {
        console.warn(
          isDraftGone
            ? "Draft not found (likely deleted server-side). Retrying with a fresh draft."
            : "Draft ownership conflict detected. Attempting to recover data before retrying."
        );
        const { draftId, clearDraftId } = useSplitBillStore.getState();

        if (isOwnershipConflict) {
          try {
            // Attempt to recover data from the old draft
            if (draftId) {
              const response = await draftApi.getById(draftId);
              if (response.success && response.draft) {
                console.log("Successfully recovered draft data.");
                // Note: The UI state (expenses, participants, etc.)
                // should already be in sync with the frontend state.
                // We just need to ensure the stale ID is gone.
              }
            }
          } catch (recoveryErr) {
            console.error("Failed to recover draft data:", recoveryErr);
          }
        }

        clearDraftId();
        return saveDraft(true);
      }
      console.error("Failed to save draft:", err);
      throw err;
    }
  };

  const handleFinalize = async () => {
    if (isFinalizingRef.current) return;

    // Last gate before anything is saved: every save path ends here (the
    // step 3/4 buttons, ?finalize=true after login or from the home card), and
    // the backend accepts Rp0 / negative / 1-person bills. Reuses the guard
    // sheet so the user gets the same way back to the step that fixes it.
    const issue = getBillIssue(useSplitBillStore.getState());
    if (issue) {
      setGuardKind(issue);
      setIsGuardOpen(true);
      trackSplitBill.validationError(step, `Simpan diblok: ${issue}`);
      return;
    }

    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    try {
      isFinalizingRef.current = true;
      setIsFinalizing(true);

      const { draftId, clearDraftId } = useSplitBillStore.getState();
      let recordId = "";

      const finalActivityName = activityName.trim() || getDefaultActivityName();
      if (finalActivityName !== activityName) {
        setActivityName(finalActivityName);
      }
      const payload = mapFrontendToBackend(
        {
          activityName: finalActivityName,
          totalAmount: totalSpent,
          people,
          expenses,
          additionalExpenses,
          selectedPaymentMethodIds,
        },
        calculationResult,
        paymentMethods
      );

      if (draftId) {
        try {
          // Finalize reads the server's copy of the draft, which can lag behind
          // this device: entry points like the home card's ?finalize=true skip
          // the step 3 save. Sync first so the record matches what the user sees.
          await draftApi.update(draftId, toStep3DraftUpdate(payload));
          const response = await draftApi.finalize(draftId);
          recordId = response.record.id;
        } catch (finalizeErr: unknown) {
          const status =
            (finalizeErr as { status?: number })?.status ??
            (finalizeErr as { response?: { status?: number } })?.response?.status;
          const message = (finalizeErr as { message?: string })?.message ?? "";
          const isOwnershipConflict = status === 403 || /tidak memiliki akses/i.test(message);
          const isDraftGone = status === 404 || /draft.*tidak ditemukan/i.test(message);
          if (isOwnershipConflict || isDraftGone) {
            // Stale draftId — either from a different user/session (guest
            // draft created before login) or because the draft row was
            // deleted server-side. Either way, discard it and create a
            // fresh record directly so the user's work is not lost/blocked.
            console.warn(
              isDraftGone
                ? "Finalize: draft not found (deleted server-side), falling back to direct create."
                : "Finalize ownership conflict: stale draftId, falling back to direct create."
            );
            clearDraftId();
          } else {
            throw finalizeErr;
          }
        }
      }

      if (!recordId) {
        // Fallback: direct creation (no draft, or draft ownership conflict above)
        const response = await splitBillApi.create(payload);
        recordId = response.record?.id || response.data?.record?.id || "";
      }

      setLastSavedId(recordId);
      setIsSaved(true);

      const summarySnapshot = {
        id: recordId,
        activityName: finalActivityName,
        totalSpent,
        peopleCount: people.length,
      };
      setSavedSummary(summarySnapshot);
      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          "splitbill_success_summary",
          JSON.stringify(summarySnapshot),
        );
      }

      const bucketIdToRedirect = sourceBucketId;
      if (bucketIdToRedirect && sourceReceiptId) {
        useSplitLaterStore.getState().markReceiptCompleted(
          sourceReceiptId,
          recordId,
          finalActivityName,
          totalSpent
        ).catch((err) => console.error("Failed to mark split-later receipt completed:", err));
      }

      clearDraftAfterFinalize();
      trackSplitBill.save({
        total_amount: totalSpent,
        num_participants: people.length,
        num_items: expenses.length + additionalExpenses.length,
        activity_name: finalActivityName,
      });

      // 1. Update current URL to include saved=true so back navigation shows the success card
      router.replace(`/split-bill?step=4&saved=true&id=${recordId}`);

      // 2. Navigate to detail page with new=true or back to bucket
      setTimeout(() => {
        if (bucketIdToRedirect) {
          router.push(`/member/split-later/${bucketIdToRedirect}`);
        } else {
          router.push(`/history/split-bill/${recordId}?new=true`);
        }
      }, 100);
    } catch (e: any) {
      console.error("Failed to finalize split bill:", e);
      toast.error("Gagal menyimpan split bill: " + (e.message || "Terjadi kesalahan"));
      // Stays set on success so a saved bill can't be finalized twice, but a
      // failure has to leave the button retryable.
      isFinalizingRef.current = false;
    } finally {
      setIsFinalizing(false);
    }
  };

  /** Step 3: save the draft, then turn it into a saved bill. */
  const saveAndFinalize = async () => {
    setIsCalculating(true);
    try {
      await saveDraft();
      await handleFinalize();
    } catch {
      toast.error("Gagal menyimpan split bill. Coba lagi.");
    } finally {
      // Also after a failed finalize, or the button spins forever
      setIsCalculating(false);
    }
  };

  // Auto-finalize after login, or from the home card's "Simpan split bill"
  // (?step=4&finalize=true). Waits until:
  //   - the entry guard has checked this step (the persisted draft is loaded)
  //     and found nothing; handleFinalize re-checks and blocks anyway
  //   - auth is final, so isVip is known
  //   - a non-VIP on step 4 has seen the result ad (the direct-step-4 ad
  //     effect shows it; closing it flips hasSeenResultAd and re-runs this).
  //     Step 3 is only reached here after the login the save button asked
  //     for, and that button already showed the ad.
  useEffect(() => {
    const finalizeParam = searchParams.get("finalize") === "true";
    if (
      finalizeParam &&
      isAuthenticated &&
      isAuthReady &&
      (step === 3 || step === 4) &&
      !isSaved &&
      guardResolvedStep === step &&
      !isGuardOpen &&
      (isVip || hasSeenResultAd || step === 3) &&
      !isFinalizingRef.current
    ) {
      if (step === 3) {
        saveAndFinalize();
      } else {
        handleFinalize();
      }
    }
  }, [isAuthenticated, isAuthReady, searchParams, step, isSaved, guardResolvedStep, isGuardOpen, isVip, hasSeenResultAd]);

  const proceedToStep4 = async () => {
    setIsCalculating(true);
    try {
      await saveDraft();
      toast.success("Split bill berhasil dihitung", {
        description: "Cek rincian siapa bayar ke siapa.",
        duration: 3000,
      });
      triggerConfetti();
      trackSplitBill.calculate({
        total_amount: totalSpent,
        num_participants: people.length,
      });
      if (activityName) {
        trackSplitBill.autofillView(activityName);
      }
      const nextStepNum = 4;
      trackSplitBill.stepComplete(nextStepNum, "Hasil");
      router.replace(`/split-bill?step=${nextStepNum}`);
    } catch (err) {
      toast.error("Gagal menyimpan detail split bill. Silakan coba lagi.");
    } finally {
      setIsCalculating(false);
    }
  };

  const advanceStep = async () => {
    if (step === 3) {
      if (!isVip) {
        const selectedAd = await getRandomAdCampaign();
        setCurrentAd(selectedAd);
        setOnAdFinishedCallback(() => proceedToStep4);
        setShowAdModal(true);
        return;
      }
      await proceedToStep4();
      return;
    } else {
      // PRO TIP: We now await saveDraft even for Step 1 & 2 to ensure
      // the draftId is properly set in the store before moving to the next step.
      // This prevents race conditions and "STEP_1" stuck issues for logged-in users.
      setIsSavingDraft(true);
      try {
        await saveDraft();
      } catch (err) {
        console.error("Failed to save draft:", err);
      } finally {
        setIsSavingDraft(false);
      }
    }


    const nextStepNum = step + 1;
    const stepNames = ["", "Teman", "Bill", "Detail", "Hasil"];
    trackSplitBill.stepComplete(
      nextStepNum,
      stepNames[nextStepNum] || "",
      step === 2 ? activeTab : undefined,
    );
    haptic("medium");
    router.replace(`/split-bill?step=${nextStepNum}`);
  };

  const nextStep = async () => {
    if (step === 1 && people.length < 2) {
      const errorMsg =
        "Waduh, minimal harus ada 2 orang buat Split Bill nih! 👥";
      haptic("error");
      // Toast copy is plain; the tracked message keeps its old wording for analytics continuity
      toast.error("Tambahin minimal 2 orang dulu ya");
      trackSplitBill.validationError(step, errorMsg);
      return;
    }
    if (step === 2) {
      const unassignedItems = expenses.filter(
        isIncomplete,
      );
      if (unassignedItems.length > 0) {
        const errorMsg =
          "Beberapa item belum di-assign 'Split dengan' atau 'Dibayar oleh'. Tolong lengkapi dulu ya!";
        haptic("error");
        revealFirstIncompleteRow();
        toast.error("Lengkapi item yang ditandai kuning dulu ya!");
        trackSplitBill.validationError(step, errorMsg);
        return;
      }
      const unassignedAdx = additionalExpenses.filter(
        isIncomplete,
      );
      if (unassignedAdx.length > 0) {
        haptic("error");
        revealFirstIncompleteRow();
        toast.error("Lengkapi biaya tambahan yang ditandai kuning dulu ya!");
        // GA4 cuts parameter values at 100 characters, so track a shorter message
        trackSplitBill.validationError(
          step,
          "Biaya tambahan belum di-assign 'Split dengan' atau 'Dibayar oleh'",
        );
        return;
      }
      // All rows complete but the total is Rp0 or minus (a discount bigger
      // than the items): step 3 would only bounce the user back here
      if (getBillIssue({ people, expenses, additionalExpenses }) === "total") {
        haptic("error");
        toast.error("Total tagihan harus lebih dari Rp0. Cek lagi nominal diskonnya, ya");
        trackSplitBill.validationError(step, "Total 0 atau minus");
        return;
      }
      if (!activityName.trim()) {
        setActivityName(getDefaultActivityName());
      }

      // Compare each scanned receipt's printed total with the items that came
      // from that same scan. Manual items never count. A receipt whose items
      // were all deleted drops out, so re-scanning or removing a receipt
      // can't leave a stale total behind; editing/deleting part of a
      // receipt's items still flags the drift.
      const rowsFromScan = (scanId: string) => [
        ...expenses.filter((e) => e.scanId === scanId),
        ...additionalExpenses.filter((e) => e.scanId === scanId),
      ];
      const liveReceipts = scannedReceipts.filter((r) => rowsFromScan(r.scanId).length > 0);
      const scanTotal = liveReceipts.reduce((sum, r) => sum + r.total, 0);
      const scanDerivedTotal = liveReceipts.reduce(
        (sum, r) => sum + rowsFromScan(r.scanId).reduce((s, row) => s + row.amount, 0),
        0,
      );

      // Whole rupiah: decimal tax/service or %-derived amounts must not flag "Selisih Rp 0"
      if (scanTotal > 0 && Math.abs(Math.round(scanDerivedTotal) - Math.round(scanTotal)) >= 1) {
        setTotalMismatchInfo({
          scanTotal,
          addedTotal: scanDerivedTotal,
        });
        setShowTotalMismatchModal(true);
        return;
      }
    }

    await advanceStep();
  };

  const handleAdClose = () => {
    setShowAdModal(false);
    // Any wizard ad counts: the step 3 -> 4 one (set before proceedToStep4
    // navigates, so step 4 doesn't show a second one), the direct step 4
    // one, and the save one (the draft is cleared right after anyway)
    useSplitBillStore.getState().setHasSeenResultAd(true);
    setAdPlacement("wizard_step3_to_4");
    if (onAdFinishedCallback) {
      onAdFinishedCallback();
      setOnAdFinishedCallback(null);
    }
  };

  const prevStep = () => {
    const hasSeen = localStorage.getItem("hasSeenDropOffSurvey");
    if (!hasSeen) {
      setSurveyTriggerStep(step);
      setIsSurveyOpen(true);
      return;
    }

    if (step > 1) {
      router.replace(`/split-bill?step=${step - 1}`);
    } else {
      if (sourceBucketId) {
        router.push(`/member/split-later/${sourceBucketId}`);
      } else {
        router.back();
      }
    }
  };

  // Native shell hides its own header on this page (the wizard has its own
  // back/home buttons up top) and instead drives the native header's back
  // button through this bridge, so it gets the exact same step/survey/
  // sourceBucketId logic as the web back button instead of a generic pop.
  const prevStepRef = useRef(prevStep);
  prevStepRef.current = prevStep;

  useEffect(() => {
    const handleNativeMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data?.type === "NATIVE_BACK") {
          prevStepRef.current();
        }
      } catch {
        // ignore non-JSON messages
      }
    };
    // react-native-webview dispatches postMessage on `document` on iOS and
    // `window` on Android — listen on both to cover either platform.
    window.addEventListener("message", handleNativeMessage);
    document.addEventListener("message", handleNativeMessage as EventListener);
    return () => {
      window.removeEventListener("message", handleNativeMessage);
      document.removeEventListener("message", handleNativeMessage as EventListener);
    };
  }, []);

  const handleSurveyComplete = () => {
    localStorage.setItem("hasSeenDropOffSurvey", "true");
    setIsSurveyOpen(false);

    if (surveyTriggerStep > 1) {
      router.replace(`/split-bill?step=${surveyTriggerStep - 1}`);
    } else {
      if (sourceBucketId) {
        router.push(`/member/split-later/${sourceBucketId}`);
      } else {
        router.back();
      }
    }
  };

  // Suggested emoji for the split bill name (offered as a button, never auto-inserted)
  const nameEmoji =
    activityName.trim() && !/^\p{Extended_Pictographic}/u.test(activityName.trim())
      ? suggestEmoji(activityName)
      : null;

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className={stepEnterClass}>
            <h2 className="sr-only">{STEP_TITLES[1]}</h2>

            <PeopleList />
          </div>
        );
      case 2:
        const subtotal = expenses.reduce((acc, curr) => acc + curr.amount, 0);
        return (
          <div className={stepEnterClass}>
            <h2 className="sr-only">{STEP_TITLES[2]}</h2>

            <div className={cn("space-y-6", FLAT_GAP)}>
              <SectionCard className="overflow-hidden">
                {/* Quota card — attached directly below Scan AI tab */}
                {activeTab === "ai" && (
                  <div>
                    <AIScanQuotaBanner variant="strip" />
                  </div>
                )}
                <CardContent className="p-0 sm:p-0">

                  <SegmentedControl
                    id="onboarding-input-method"
                    options={[
                      {
                        id: "ai",
                        label: "Scan AI",
                        icon: ScanAiTabIcon,
                      },
                      {
                        id: "manual",
                        label: "Input Manual",
                        icon: ManualTabIcon,
                        badge: isScanQuotaExhausted ? "Gratis" : undefined,
                      },
                    ]}
                    activeId={activeTab}
                    onChange={(id) => {
                      const method = id as "ai" | "manual";
                      if (method !== activeTab) {
                        trackSplitBill.inputMethod(method, "tab");
                      }
                      setActiveTab(method);
                      if (method === "ai") {
                        setIsAIBannerDismissed(true);
                      }
                    }}
                    className="mb-0"
                  />

                  {/* Quota card — attached directly below Scan AI tab
                  {activeTab === "ai" && (
                    <div className="mb-3">
                      <AIScanQuotaBanner />
                    </div>
                  )} */}

                  {activeTab === "manual" && !isAuthenticated && !isAIBannerDismissed && (
                    <div className="px-3 pb-3">
                      <AIScanPromoBanner
                        onDismiss={() => setIsAIBannerDismissed(true)}
                        onLoginClick={() => setShowAIScanAuthModal(true)}
                      />
                    </div>
                  )}

                  <div className="px-3 pb-3">
                    {activeTab === "manual" ? (
                      <ManualInputForm />
                    ) : (
                      <AIScanForm
                        onLoginClick={() => setShowAIScanAuthModal(true)}
                        onSwitchToManual={() => {
                          setActiveTab("manual");
                          trackSplitBill.inputMethod("manual", "scan_form");
                        }}
                      />
                    )}
                  </div>
                </CardContent>
              </SectionCard>

              {SHOW_AGENT_BILLY_ENTRY_CARD && <AgentBillyEntryCard />}

              {expenses.length === 0 && (
                <SectionCard className="flex flex-col items-center gap-1.5 px-6 py-8 text-center">
                  <EmptyReceiptSpot className="w-24 h-24 mb-1" />
                  <p className="text-sm font-bold text-foreground/70">Belum ada item</p>
                  <p className="text-xs text-muted-foreground max-w-[260px]">
                    Item yang kamu scan atau tambah bakal muncul di sini.
                  </p>
                </SectionCard>
              )}

              <ExpenseList />
              <AdditionalExpenses />
            </div>
          </div>
        );
      case 3:
        return (
          <div className={stepEnterClass}>
            <h2 className="sr-only">{STEP_TITLES[3]}</h2>

            <div className={cn("space-y-6", FLAT_GAP)}>

              {/* Bill Quick View - Realistic Ticket Style */}
              {SHOW_STEP3_TICKET_CARD && (
                <div className="relative group mb-4">
                  <div
                    className="bg-white border-x border-primary/10 p-8 pt-6 pb-14 relative"
                    style={{
                      filter: "drop-shadow(0 10px 15px -3px rgba(0, 0, 0, 0.05))",
                      maskImage:
                        "radial-gradient(circle 12px at left 50%, transparent 99%, black 100%), radial-gradient(circle 12px at right 50%, transparent 99%, black 100%), linear-gradient(to bottom, black 50%, transparent 100%)",
                      WebkitMaskImage:
                        "radial-gradient(circle 12px at left 50%, transparent 99%, black 100%), radial-gradient(circle 12px at right 50%, transparent 99%, black 100%), linear-gradient(to bottom, black 50%, transparent 100%)",
                      maskComposite: "intersect",
                      WebkitMaskComposite: "source-in, source-in",
                    }}
                  >
                    {/* Ticket Punch Notches (Sides) */}
                    <div className="absolute top-1/2 -left-3 w-6 h-6 bg-transparent border border-primary/10 rounded-full z-10 -translate-y-1/2 shadow-inner" />
                    <div className="absolute top-1/2 -right-3 w-6 h-6 bg-transparent border border-primary/10 rounded-full z-10 -translate-y-1/2 shadow-inner" />

                    {/* Decorative Pattern Background */}
                    <div
                      className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(#7c3aed_1px,transparent_1px)] [background-size:12px_12px]"
                      style={{
                        maskImage:
                          "linear-gradient(to bottom, black 85%, transparent 100%)",
                        WebkitMaskImage:
                          "linear-gradient(to bottom, black 85%, transparent 100%)",
                      }}
                    />

                    <div className="relative z-10 flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-primary/80 tracking-widest">
                          Siap dihitung
                        </p>
                        <h3 className="text-3xl font-bold text-primary/90 tracking-tighter">
                          {formatToIDR(totalSpent)}
                        </h3>
                        <div className="flex items-center gap-1.5 pt-0.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          <p className="text-[9px] font-bold text-amber-600/80 uppercase tracking-tight">
                            Lengkapi nama split bill (opsional)
                          </p>
                        </div>
                      </div>

                      <div className="flex -space-x-2 items-center">
                        {people.slice(0, 4).map((name, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-white shadow-md ring-1 ring-primary/5"
                          >
                            <img
                              src={getFriendAvatarUrl(name, 120)}
                              alt={name}
                            />
                          </div>
                        ))}
                        {people.length > 4 && (
                          <div className="w-8 h-8 rounded-full border-2 border-white bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary shadow-md ring-1 ring-primary/5">
                            +{people.length - 4}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Lock Indicator Overlay */}
                  <div className="absolute inset-x-0 bottom-0 h-14 flex items-end justify-center pb-2 z-20">
                    <div className="flex items-center gap-2 px-4 py-1.5 bg-white rounded-full shadow-lg shadow-primary/5 ">
                      <span className="text-xs font-bold text-primary">
                        Selesaikan Detail di Bawah ✨
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Recap: what is about to be saved */}
              <SectionCard className="flex items-center gap-3 p-4 shadow-soft">
                <button
                  type="button"
                  onClick={() => router.replace("/split-bill?step=1")}
                  aria-label="Ubah peserta"
                  className="flex shrink-0 -space-x-2 rounded-full cursor-pointer active:scale-95 transition-transform"
                >
                  {people.slice(0, 3).map((name) => (
                    <img
                      key={name}
                      src={getFriendAvatarUrl(name, 80)}
                      alt=""
                      className="h-9 w-9 rounded-full border-2 border-white bg-white"
                    />
                  ))}
                  {people.length > 3 && (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-primary/10 text-xs font-bold text-primary tabular-nums">
                      +{people.length - 3}
                    </span>
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-foreground tabular-nums">{formatToIDR(totalSpent)}</p>
                  <p className="text-xs text-muted-foreground">
                    {people.length} orang · {expenses.length + additionalExpenses.length} item
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.replace("/split-bill?step=2")}
                  className="h-8 shrink-0 rounded-full bg-primary/5 px-3 text-xs font-bold text-primary hover:bg-primary/10 cursor-pointer"
                >
                  Ubah
                </button>
              </SectionCard>

              <SectionCard className="shadow-soft">
                <CardContent className="p-5 max-sm:p-4 space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <label htmlFor="activity-name" className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      Nama split bill
                      <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
                    </label>
                  </div>

                  <div className="relative">
                    <Input
                      id="activity-name"
                      autoComplete="off"
                      enterKeyHint="done"
                      placeholder="Contoh: Makan siang tim"
                      value={activityName}
                      onChange={(e) => setActivityName(e.target.value)}
                      className={cn(
                        "bg-white border-primary/10 h-12 font-bold px-4 focus-visible:ring-primary/20",
                        nameEmoji && "pr-16",
                      )}
                    />
                    {/* Emoji is offered, not inserted: typing never jumps the cursor */}
                    {nameEmoji && (
                      <button
                        type="button"
                        onClick={() => {
                          haptic();
                          setActivityName(`${nameEmoji} ${activityName.trimStart()}`);
                        }}
                        aria-label={`Tambah ${nameEmoji} di depan nama`}
                        className="absolute right-2 top-1/2 flex h-8 -translate-y-1/2 items-center gap-0.5 rounded-full bg-primary/5 px-2.5 text-base hover:bg-primary/10 active:scale-95 transition-transform cursor-pointer"
                      >
                        <span className="text-xs font-bold text-primary">+</span>
                        {nameEmoji}
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground px-1 -mt-2">
                    Muncul di riwayat dan saat dibagikan ke teman.
                  </p>

                  <div className="flex gap-2 overflow-x-auto pt-1 pb-1 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                    {[
                      { name: "Makan Bareng", emoji: "🍱" },
                      { name: "Liburan", emoji: "✈️" },
                      { name: "Patungan Kado", emoji: "🎁" },
                      { name: "Tagihan", emoji: "🏠" },
                      { name: "Belanja", emoji: "🛒" },
                    ].map((pick) => (
                      <button
                        key={pick.name}
                        onClick={() => {
                          haptic();
                          setActivityName(`${pick.emoji} ${pick.name}`);
                          trackSplitBill.quickPickActivity(pick.name);
                        }}
                        className={cn(
                          "flex shrink-0 items-center gap-1.5 h-8 px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-all active:scale-95 cursor-pointer",
                          activityName === `${pick.emoji} ${pick.name}`
                            ? "border-primary bg-primary text-white"
                            : "border-slate-200 bg-white text-foreground hover:bg-slate-50",
                        )}
                      >
                        <span>{pick.emoji}</span>
                        <span>{pick.name}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </SectionCard>

              <SectionCard className="shadow-soft">
                <CardContent
                  id="onboarding-payment-methods"
                  className="p-5 max-sm:p-4 space-y-4"
                >
                  {paymentMethods.length === 0 ? (
                    <div className="flex items-center gap-3">
                      <WalletMiniIcon className="h-10 w-10" hue="blue" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-foreground">Dompet penerima</p>
                        <p className="text-xs text-muted-foreground">Tambah rekening atau e-wallet biar teman gampang transfer.</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9 shrink-0 gap-1 border-slate-200 px-3 text-xs font-bold"
                        onClick={openAddWallet}
                      >
                        <Plus className="h-4 w-4" />
                        Tambah
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between px-1">
                        <label className="text-sm font-bold flex items-center gap-1.5">
                          Dompet penerima
                          <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
                        </label>
                        {selectedPaymentMethodIds.length > 0 && (
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                            {selectedPaymentMethodIds.length} dipilih
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground px-1 -mt-2 leading-relaxed">
                        Pilih ke mana teman transfer. Bisa lebih dari satu.
                      </p>

                      <div className="flex items-stretch gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:-mx-1 sm:px-1">
                        <button
                          type="button"
                          onClick={openAddWallet}
                          className="flex w-[18vw] max-w-[88px] shrink-0 flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-slate-300 bg-slate-50 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-slate-100 active:scale-95 cursor-pointer"
                        >
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-primary">
                            <Plus className="h-4 w-4" />
                          </span>
                          Tambah
                        </button>

                        {orderedPaymentMethods.map((method: PaymentMethod) => (
                          <WalletSelectionCard
                            key={method.id}
                            method={method}
                            isSelected={selectedPaymentMethodIds.includes(
                              method.id,
                            )}
                            onClick={() => {
                              const isSelected = !selectedPaymentMethodIds.includes(
                                method.id,
                              );
                              haptic();
                              togglePaymentMethodSelection(method.id);
                              trackWallet.selectPaymentMethod(
                                method.id,
                                isSelected,
                              );
                            }}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </CardContent>
              </SectionCard>

              <AddPaymentMethodBottomSheet
                isOpen={isAddWalletOpen}
                onClose={() => setIsAddWalletOpen(false)}
                onMethodAdded={(id: string) => {
                  if (!selectedPaymentMethodIds.includes(id)) {
                    setSelectedPaymentMethodIds([
                      ...selectedPaymentMethodIds,
                      id,
                    ]);
                  }
                }}
              />
            </div>
          </div>
        );
      case 4:
        if (isSaved) {
          const displayActivityName =
            savedSummary?.activityName || activityName || "Aktivitas Tanpa Nama";
          const displayTotalSpent = savedSummary?.totalSpent ?? totalSpent;
          const displayPeopleCount = savedSummary?.peopleCount ?? people.length;

          return (
            <SuccessSection
              title="Split bill tersimpan"
              illustrationNode={<SavedBillSpot className="h-28 w-28" />}
              subtitle="Rinciannya aman di riwayat. Buka detailnya buat bagikan gambar atau link ke teman."
              actions={[]}
              className="duration-300 max-sm:pt-6"
            >
              {/* Mobile: full-bleed like the other steps' sections. In a centered
                  flex column, w-full + -mx-4 would only shift the card, so it
                  stretches with auto width instead */}
              <SectionCard className="w-full p-4 text-left max-sm:w-auto max-sm:self-stretch">
                <div className="min-w-0 space-y-1">
                  <h3 className="line-clamp-2 break-words text-lg font-bold leading-snug text-foreground">
                    {displayActivityName}
                  </h3>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date().toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>

                {/* Wraps instead of overlapping when the amount is long or the screen narrow */}
                <div className="mt-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-2 border-t border-dashed border-slate-200 pt-3">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Total tagihan</p>
                    <p className="text-[28px] font-bold leading-tight tracking-tight text-primary tabular-nums">
                      {formatToIDR(displayTotalSpent)}
                    </p>
                  </div>
                  <span className="mb-1 flex shrink-0 items-center gap-1 rounded-full bg-slate-100 py-1 pl-1.5 pr-2.5 text-xs font-bold text-foreground">
                    <FriendsMiniIcon className="h-5 w-5" />
                    {displayPeopleCount} orang
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-1">
                  <Button
                    className="h-12 w-full font-bold"
                    href={`/history/split-bill/${lastSavedId}?new=true`}
                  >
                    <Share2 className="mr-2 h-5 w-5" />
                    Lihat detail & bagikan
                  </Button>
                  {/* Home is already in the header; the useful next step here is a new bill */}
                  <Button
                    variant="ghost"
                    className="h-11 w-full font-bold text-primary shadow-none hover:bg-primary/5"
                    href="/split-bill?step=1"
                    onClick={() => trackSplitBill.reEntry()}
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    Bikin split bill baru
                  </Button>
                </div>
              </SectionCard>
            </SuccessSection>
          );
        }
        return (
          <div className={stepEnterClass}>
            <h2 className="sr-only">{STEP_TITLES[4]}</h2>

            <div className={cn("space-y-6", FLAT_GAP)}>
              {expenses.length === 0 ? (
                <SectionCard className="flex flex-col items-center gap-1.5 px-6 py-8 text-center">
                  <EmptyReceiptSpot className="w-24 h-24 mb-1" />
                  <p className="text-sm font-bold text-foreground/70">Belum ada item</p>
                  <p className="text-xs text-muted-foreground max-w-[260px]">
                    {people.length === 0
                      ? "Tambah teman dan item dulu, baru hasil split-nya muncul di sini."
                      : "Tambah item dulu, baru hasil split-nya muncul di sini."}
                  </p>
                  <Button
                    href={people.length === 0 ? "/split-bill?step=1" : "/split-bill?step=2"}
                    variant="outline"
                    className="mt-3 h-11 px-6 font-bold border-primary/20 text-primary shadow-none hover:shadow-none hover:bg-primary/5"
                  >
                    {people.length === 0 ? "Tambah teman" : "Tambah item"}
                  </Button>
                </SectionCard>
              ) : (
                <>

                  <BillSummary
                    showDownload={false}
                    // Sharing unlocks only after saving (the success screen), so
                    // the locked buttons here just repeated the footer CTA
                    hideShareActions
                    hideMonitorButton
                  />

                  <div className="flex flex-col items-center gap-3 pt-4">
                    <Button
                      onClick={() => {
                        trackSplitBill.restart();
                        router.push("/split-bill?step=1");
                      }}
                      variant="ghost"
                      className="text-muted-foreground hover:text-primary font-bold text-sm transition-colors"
                    >
                      {/* Only goes back to step 1; the draft stays as is */}
                      <Pencil className="w-4 h-4 mr-2" />
                      Ubah dari awal
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      default:
        return null;
    }
  };
  const steps = [
    { id: 1, label: "Teman", icon: Users },
    { id: 2, label: "Item", icon: ReceiptText },
    { id: 3, label: "Detail", icon: PenLine },
    { id: 4, label: "Hasil", icon: CheckSquare },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center relative">
      <Header
        title={
          !isSaved && STEP_TITLES[step] ? STEP_TITLES[step] : "Split Bill"
        }
        showBackButton
        onBack={prevStep}
        sticky={true}
        className="rounded-b-none shadow-none"
        rightContent={
          <div className="flex items-center">
            {currentTutorialStep && !isSaved && (
              <button
                onClick={openTutorial}
                className="relative w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Lihat panduan step ini"
                aria-label="Lihat panduan step ini"
              >
                <CircleHelp className="w-5 h-5 text-white" />
                {/* Hint for first-time visitors until they open it once */}
                {_hasHydrated && !hasSeenTutorial && (
                  <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-primary bg-amber-400" />
                )}
              </button>
            )}
            <button
              onClick={() => router.push(isAuthenticated ? "/member" : "/")}
              className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
              title={isAuthenticated ? "Ke Beranda Member" : "Ke Landing Page"}
            >
              <Home className="w-5 h-5 text-white" />
            </button>
          </div>
        }
      />

      <div className={cn("relative w-full max-w-[600px] flex-1 flex flex-col", FLAT_BACKDROP)}>
        {/* Stepper Row */}
        {!isSaved && (
          <div className="relative z-20 max-sm:bg-white max-sm:border-b max-sm:border-slate-200/70">
            <StepperV2 steps={steps} currentStep={step} className="max-sm:bg-white" />
          </div>
        )}

        <main className="relative z-10 w-full px-4 pt-4 max-sm:pt-0 pb-8 space-y-8">
          <FlatSectionsProvider>
            <div key={step}>{renderStep()}</div>
          </FlatSectionsProvider>
        </main>
      </div>

      {/* Sticky CTA Footer. Not on the saved success card: its actions live in the card, so the bar would be an empty strip */}
      {!(step === 4 && isSaved) && (
      <div className="sticky bottom-0 w-full z-50 pointer-events-none flex justify-center mt-auto">
        <div className="w-full max-w-[600px] relative pointer-events-auto flex flex-col">
          {/* Solid background area for the actions */}
          <div className={cn("bg-background px-4 pb-4 pb-safe flex flex-col max-sm:bg-white max-sm:pt-3 max-sm:border-t max-sm:border-slate-200/70", step === 4 && !isSaved && expenses.length > 0 && "max-sm:border-t-0")}>
            {step === 1 && (
              <Button
                onClick={nextStep}
                // Enabled only once the 2-person minimum is met
                disabled={people.length < 2}
                loading={isSavingDraft}
                loadingText="Menyimpan..."
                className={cn(
                  "w-full h-14 text-lg font-bold transition-all duration-300 flex items-center justify-center",
                  people.length >= 2
                    ? "bg-primary text-white active:scale-95"
                    : "opacity-100 bg-primary/10 text-primary/40 shadow-none",
                )}
              >
                {people.length < 2
                  ? `Tambah ${2 - people.length} Orang Lagi`
                  : "Lanjut ke Input Pengeluaran"}
                <ChevronRight className="ml-2 w-5 h-5" />
              </Button>
            )}

            {step === 2 && (
              <>
                {expenses.length > 0 && (
                  <div className="flex items-center justify-between gap-3 px-1 py-2 max-sm:pt-0">
                    <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                      <ReceiptItemsMiniIcon className="h-5 w-5" />
                      <span>
                        Total <span className="font-semibold text-foreground">{expenses.length + additionalExpenses.length} item</span>
                      </span>
                    </div>
                    <span className="shrink-0 text-base font-bold text-primary tabular-nums">
                      {formatToIDR(totalSpent)}
                    </span>
                  </div>
                )}

                <Button
                  onClick={nextStep}
                  disabled={expenses.length === 0}
                  loading={isSavingDraft}
                  loadingText="Menyimpan..."
                  className={cn(
                    "w-full h-14 text-base font-bold transition-all duration-300 flex items-center justify-center",
                    expenses.length > 0 &&
                      unassignedCount === 0 &&
                      unassignedAdxCount === 0
                      ? "bg-success text-success-foreground"
                      : "bg-primary text-white",
                    expenses.length === 0 &&
                    "opacity-100 bg-primary/10 text-primary/40 shadow-none",
                  )}
                >
                  {(() => {
                    const totalUnassigned = unassignedCount + unassignedAdxCount;
                    if (expenses.length > 0 && totalUnassigned === 0) {
                      return "Lanjut ke detail";
                    }
                    if (totalUnassigned > 0) {
                      return `Atur ${totalUnassigned} item lagi`;
                    }
                    return "Lanjut";
                  })()}
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </>
            )}

            {step === 3 && !isAuthenticated && (
              <p className="pb-2 text-center text-xs text-muted-foreground">
                Lihat hasil tanpa login, atau simpan biar bisa dibagikan ke teman.
              </p>
            )}
            {step === 3 && (
              <div className={cn("grid gap-3", isAuthenticated ? "grid-cols-1" : "grid-cols-2")}>
                {!isAuthenticated && (
                  <Button
                    onClick={nextStep}
                    loading={isCalculating}
                    loadingText="Menghitung..."
                    variant="outline"
                    className="h-14 text-base font-bold border-primary/20 text-primary hover:bg-primary/5 active:scale-95 transition-all flex items-center justify-center"
                  >
                    <Eye className="mr-1.5 w-4 h-4" /> Lihat hasil
                  </Button>
                )}

                <Button
                  onClick={() => {
                    const action = () => {
                      if (!isAuthenticated) {
                        setShowAuthModal(true);
                        return;
                      }
                      // If authenticated, do the save and calculate
                      saveAndFinalize();
                    };

                    if (!isVip) {
                      // Returned, so the button shows its spinner while the ad loads
                      return getRandomAdCampaign().then((selectedAd) => {
                        setCurrentAd(selectedAd);
                        setOnAdFinishedCallback(() => action);
                        setShowAdModal(true);
                      });
                    }
                    action();
                  }}
                  disabled={isCalculating}
                  loading={isFinalizing || (isCalculating && isAuthenticated)}
                  loadingText="Menyimpan..."
                  className="h-14 text-base font-bold bg-primary text-white active:scale-95 transition-all flex items-center justify-center"
                >
                  <CheckCircle2 className="mr-1.5 w-4 h-4" /> {isAuthenticated ? "Hitung & simpan" : "Simpan"}
                </Button>
              </div>
            )}

            {step === 4 && !isSaved && expenses.length > 0 && (
              <>
              <SaveToShareBanner />
              <Button
                onClick={() => {
                  if (expenses.length === 0) {
                    toast.error("Belum ada item", {
                      description: "Tambahkan item dulu sebelum disimpan.",
                      duration: 4000,
                    });
                    return;
                  }
                  const hasUnassigned = expenses.some(
                    isIncomplete
                  );
                  const hasUnassignedAdx = additionalExpenses.some(
                    isIncomplete
                  );
                  if (hasUnassigned || hasUnassignedAdx) {
                    toast.error("Ada item yang belum lengkap", {
                      description: "Pilih yang bayar dan split dengan siapa di semua item.",
                      duration: 4000,
                    });
                    return;
                  }
                  handleFinalize();
                }}
                loading={isFinalizing}
                loadingText="Menyimpan..."
                className="w-full h-14 text-lg font-bold bg-primary text-white active:scale-95 transition-all !disabled:opacity-70 flex items-center justify-center"
              >
                <CheckCircle2 className="mr-2 w-5 h-5" /> Simpan & bagikan
              </Button>
              </>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          handleFinalize();
        }}
        title="Simpan split bill kamu"
        description="Login gratis biar hasilnya tersimpan dan bisa dibagikan."
        benefits={[
          "Link hasil bisa dibagikan ke teman",
          "Riwayat split bill tersimpan di akun",
          "Buka lagi dari HP mana aja",
        ]}
        illustration={<SavedBillSpot className="h-24 w-24" />}
        redirectPath={(() => {
          const currentParams = new URLSearchParams(searchParams.toString());
          currentParams.set("step", step.toString());
          currentParams.set("finalize", "true");
          return `${pathname}?${currentParams.toString()}`;
        })()}
      />

      <BottomSheet
        isOpen={isGuardOpen}
        // Not dismissible: the step can't be finished as is, so the CTA back
        // to the step that fixes it is the only way out
        onClose={() => {}}
        dismissible={false}
        title={guardCopy.title}
        footer={
          <Button
            onClick={() => {
              setIsGuardOpen(false);
              // Straight to the step: prevStep could open the drop-off survey
              router.replace(guardCopy.href);
            }}
            className="h-12 w-full font-bold cursor-pointer"
          >
            {guardCopy.cta}
          </Button>
        }
      >
        <div className="flex flex-col items-center text-center">
          {guardKind === "friends" ? (
            <NoFriendsSpot className="h-24 w-24" />
          ) : guardKind === "incomplete" ? (
            <ReceiptMismatchSpot className="h-24 w-24" />
          ) : (
            <EmptyReceiptSpot className="h-24 w-24" />
          )}
          <p className="mt-2 max-w-[320px] text-sm leading-relaxed text-muted-foreground">
            {guardCopy.description}
          </p>
        </div>
      </BottomSheet>

      <BottomSheet
        isOpen={showTotalMismatchModal}
        onClose={() => setShowTotalMismatchModal(false)}
        title="Total belum cocok sama struk"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => setShowTotalMismatchModal(false)}
              className="h-12 border-slate-200 font-semibold text-foreground cursor-pointer"
            >
              Periksa lagi
            </Button>
            <Button
              onClick={() => {
                setShowTotalMismatchModal(false);
                advanceStep();
              }}
              className="h-12 font-bold cursor-pointer"
            >
              Tetap lanjut
            </Button>
          </div>
        }
      >
        <div className="flex flex-col items-center text-center">
          <ReceiptMismatchSpot className="h-20 w-20" />
          <p className="mt-2 max-w-[320px] text-sm leading-relaxed text-muted-foreground">
            {totalMismatchInfo && totalMismatchInfo.addedTotal < totalMismatchInfo.scanTotal
              ? "Kayaknya ada item yang kelewat. Cek lagi daftar item dengan struknya."
              : "Kayaknya ada item dobel atau nominal yang salah. Cek lagi dengan struknya."}
          </p>
        </div>

        {totalMismatchInfo && (
          <div className="mt-4 rounded-sm border border-slate-200 bg-white text-sm">
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="text-muted-foreground">Total di struk</span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatToIDR(totalMismatchInfo.scanTotal)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5">
              <span className="text-muted-foreground">Total item hasil scan</span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatToIDR(totalMismatchInfo.addedTotal)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 bg-amber-50 px-4 py-3">
              <span className="font-bold text-amber-900">Selisih</span>
              <span className="text-base font-bold text-amber-700 tabular-nums">
                {formatToIDR(Math.abs(totalMismatchInfo.scanTotal - totalMismatchInfo.addedTotal))}
              </span>
            </div>
          </div>
        )}

        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          Yang dibandingkan cuma item dari scan struk. Item yang kamu tambah manual gak ikut dihitung.
        </p>
      </BottomSheet>

      {/* Auth Modal for AI Scan Entry Points */}
      <AuthModal
        isOpen={showAIScanAuthModal}
        onClose={() => setShowAIScanAuthModal(false)}
        title="Masuk untuk Scan AI"
        description="Foto struknya, AI yang baca item, harga, dan pajaknya. Gratis."
        benefits={[
          "Scan struk otomatis, gak perlu ketik satu-satu",
          "Kuota scan lebih banyak tiap hari",
          "Riwayat split bill tersimpan di akun",
        ]}
        showRegisterLink={false}
        iconSrc="/img/feature-splitbill-scan.png"
        redirectPath={(() => {
          const currentParams = new URLSearchParams(searchParams.toString());
          currentParams.set("step", "2");
          currentParams.set("tab", "ai");
          return `${pathname}?${currentParams.toString()}`;
        })()}
      />

      {currentTutorialStep && (
        <TutorialOverlay
          key={currentTutorialStep.id}
          steps={[currentTutorialStep]}
          isOpen={isTutorialOpen}
          onClose={closeTutorial}
          onComplete={completeTutorial}
          onStepChange={() => { }}
        />
      )}

      {(step === 2 || step === 3) && (
        <VisualReceiptPreview
          bottomClass={step === 2 && expenses.length > 0 ? "bottom-32" : "bottom-24"}
        />
      )}

      <DropOffSurveyBottomSheet
        isOpen={isSurveyOpen}
        onComplete={handleSurveyComplete}
        step={surveyTriggerStep}
      />

      <InterstitialAdModal
        isOpen={showAdModal}
        ad={currentAd}
        onClose={handleAdClose}
        placement={adPlacement}
      />

      {/* SplitBill Chat Agent: no floating FAB in the wizard */}
      <ChatRoom />
    </div>
  );
};

export default function SplitBillClientPage() {
  return (
    <Suspense fallback={<SplitBillShell />}>
      <SplitBillContent />
    </Suspense>
  );
}
