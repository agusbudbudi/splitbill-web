"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig, type PanInfo } from "framer-motion";
import { Check, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import { LockMiniIcon } from "@/components/illustrations/icons/MiniIcons";
import { BillNotFoundSpot } from "@/components/illustrations/spot/BillNotFoundSpot";
import { EmptyReceiptSpot } from "@/components/illustrations/spot/EmptyReceiptSpot";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { PanelBackButton } from "@/components/ui/PanelBackButton";
import { FLAT_GAP, FlatSectionsProvider, MEMBER_PANEL_BLEED, SectionCard } from "@/components/ui/SectionCard";
import { getCurrentUser } from "@/lib/api/auth";
import { claimLevelReward, fetchLevels, fetchMyLevel } from "@/lib/api/levels";
import { useAuthStore } from "@/lib/stores/authStore";
import { useUIStore } from "@/lib/stores/uiStore";
import type { LevelAchievement, LevelReward, UserLevel, UserLevelMeResponse } from "@/lib/types/level";
import { cn, formatCompactIDR } from "@/lib/utils";
import {
  computeAchievableProgress,
  formatRewardSentence,
  getLevelThemeIndex,
  LEVEL_GLOW,
  LEVEL_ICONS,
  LEVEL_THEMES,
  mergeRewards,
  type RuleProgress,
} from "@/lib/utils/level";

type LevelStatus = "current" | "achieved" | "next" | "locked";

const STATUS_LABELS: Record<LevelStatus, string> = {
  current: "Sekarang",
  achieved: "Udah dicapai",
  next: "Berikutnya",
  locked: "Belum terbuka",
};

const METRICS = {
  splitCount: { label: "Split bill", image: "/img/user-level/split-bill.png", info: "Jumlah split bill yang kamu buat" },
  totalAmount: { label: "Total nominal", image: "/img/user-level/total-nominal.png", info: "Total nominal semua split bill kamu" },
  friendCount: { label: "Teman", image: "/img/user-level/teman.png", info: "Jumlah teman yang kamu simpan" },
} as const;

const METRIC_KEYS = ["splitCount", "totalAmount", "friendCount"] as const;

const REWARD_ICONS = {
  free_scan_ai: "/img/cara-pakai/split-bill/ai-scan-struk.png",
  max_split_bill: "/img/user-level/split-bill.png",
} as const;

const SWIPE_THRESHOLD = 60;

const PULSE = "animate-pulse bg-slate-200/80 motion-reduce:animate-none";

const contentVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 36 : -36, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -36 : 36, opacity: 0 }),
};

const formatMetric = (metric: keyof typeof METRICS, value: number) =>
  metric === "totalAmount" ? formatCompactIDR(value) : value.toLocaleString("id-ID");

function getStatus(level: UserLevel, me: UserLevelMeResponse): LevelStatus {
  if (!me.currentLevel) return "locked";
  if (level.id === me.currentLevel.id) return "current";
  if (level.id === me.nextLevel?.id) return "next";
  return level.order <= me.currentLevel.order ? "achieved" : "locked";
}

const MetricImage = ({ src }: { src: string }) => (
  <img src={src} alt="" className="h-9 w-9 shrink-0 object-contain" />
);

/** Back and help; on the hero they sit on its color, elsewhere on the gray backdrop. */
const TopBar = ({ onInfo }: { onInfo: () => void }) => (
  <div className="flex items-center justify-between">
    <PanelBackButton fallbackHref="/member/profile" iconOnly />
    <button
      type="button"
      onClick={onInfo}
      aria-label="Tentang level"
      className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-muted-foreground transition-colors after:absolute after:-inset-1.5 after:content-[''] hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
    >
      <HelpCircle className="h-4 w-4" aria-hidden />
    </button>
  </div>
);

/** Reaches the header and the screen edges on mobile, a card from `sm` up. */
const HERO_CLASS = "relative overflow-hidden px-4 pt-3 max-sm:-mx-4 sm:rounded-md sm:px-6 sm:pt-4";


/**
 * Mascot, name and status. Same base color as the header, so both read as
 * one piece. Swipe for other levels.
 */
const LevelHero = ({
  level,
  status,
  direction,
  onSwipe,
  onInfo,
}: {
  level: UserLevel;
  status: LevelStatus;
  direction: number;
  onSwipe: (info: PanInfo) => void;
  onInfo: () => void;
}) => {
  const themeIndex = getLevelThemeIndex(level.order);
  const theme = LEVEL_THEMES[themeIndex];
  const isLocked = status === "next" || status === "locked";

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.15}
      onDragEnd={(_, info) => onSwipe(info)}
      className={cn(HERO_CLASS, LEVEL_GLOW, "touch-pan-y", theme.accent, "text-white")}
    >
      <TopBar onInfo={onInfo} />
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={level.id}
          custom={direction}
          variants={contentVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="flex min-h-40 items-center gap-1 sm:min-h-0 sm:gap-4"
        >
          {/* Pulled down, so the banner's edge just touches the feet. The other
              negative margins eat the empty space around the artwork. */}
          <div className="relative -mb-5 -ml-3 shrink-0 self-end sm:-mb-6 sm:-mt-5">
            <img
              src={level.icon || LEVEL_ICONS[themeIndex]}
              alt=""
              draggable={false}
              className={cn(
                "h-42 w-42 object-contain object-bottom max-[359px]:h-32 max-[359px]:w-32 sm:h-50 sm:w-50",
                isLocked && "opacity-60 grayscale",
              )}
            />
            {isLocked && <LockMiniIcon className="absolute bottom-7 right-2 h-11 w-11 sm:bottom-9 sm:h-12 sm:w-12" />}
          </div>
          <div className="min-w-0 flex-1 py-5 sm:pb-6 sm:pt-0">
            <p className="text-xs font-semibold sm:text-sm">
              Level {level.order} · {STATUS_LABELS[status]}
            </p>
            <h1 className="mt-0.5 break-words text-xl font-bold sm:text-2xl">{level.name}</h1>
            {level.description && <p className="mt-1 text-sm font-medium sm:text-base">{level.description}</p>}
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};

/** Every level side by side, to jump between them; also shows how far the user is. */
const LevelPicker = ({
  levels,
  activeIndex,
  me,
  onSelect,
}: {
  levels: UserLevel[];
  activeIndex: number;
  me: UserLevelMeResponse;
  onSelect: (index: number) => void;
}) => (
  <SectionCard className="overflow-x-auto p-3 scrollbar-hide">
    <ul className="flex gap-1">
      {levels.map((level, i) => {
        const status = getStatus(level, me);
        const isDone = status === "current" || status === "achieved";
        const isActive = i === activeIndex;
        const themeIndex = getLevelThemeIndex(level.order);
        return (
          <li key={level.id} className="min-w-[68px] flex-1">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={isActive ? "true" : undefined}
              aria-label={`Level ${level.order}, ${level.name}, ${STATUS_LABELS[status].toLowerCase()}`}
              className={cn(
                "flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-sm border px-1 pb-2 pt-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                isActive ? "border-primary bg-primary/5" : "border-transparent hover:bg-slate-50",
              )}
            >
              <span className="relative">
                <span
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br p-1.5",
                    isDone ? LEVEL_THEMES[themeIndex].bg : "from-slate-100 to-slate-200",
                  )}
                >
                  <img
                    src={level.icon || LEVEL_ICONS[themeIndex]}
                    alt=""
                    className={cn("h-full w-full object-contain", !isDone && "opacity-60 grayscale")}
                  />
                </span>
                {isDone ? (
                  <span className="absolute -bottom-0.5 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={4} aria-hidden />
                  </span>
                ) : (
                  <LockMiniIcon className="absolute -bottom-0.5 -right-1 h-5 w-5" />
                )}
              </span>
              <span className={cn("text-xs", isActive ? "font-bold text-primary" : "font-medium text-muted-foreground")}>
                Level {level.order}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  </SectionCard>
);

const RewardList = ({ rewards }: { rewards: LevelReward[] }) => (
  <ul className="space-y-2">
    {mergeRewards(rewards).map((reward) => (
      <li key={reward.benefitType} className="flex items-center gap-3">
        <MetricImage src={REWARD_ICONS[reward.benefitType] ?? "/img/user-level/rewards-icon.png"} />
        <span className="min-w-0 text-sm font-semibold text-foreground">{formatRewardSentence(reward)}</span>
      </li>
    ))}
  </ul>
);

const RewardSection = ({
  achievement,
  isClaiming,
  onClaim,
}: {
  achievement: LevelAchievement;
  isClaiming: boolean;
  onClaim: () => void;
}) => (
  <SectionCard className="space-y-3 p-4">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-bold text-foreground">
        {achievement.claimed ? "Hadiah level ini" : "Ada hadiah buat kamu"}
      </h2>
      {achievement.claimed && (
        <span
          role="status"
          className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600"
        >
          <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
          Udah diklaim
        </span>
      )}
    </div>
    <RewardList rewards={achievement.rewardsSnapshot} />
    {!achievement.claimed && (
      <Button onClick={onClaim} loading={isClaiming} className="h-12 w-full font-bold">
        {isClaiming ? "Mengklaim..." : "Klaim hadiah"}
      </Button>
    )}
  </SectionCard>
);

const ProgressRow = ({ rule, remaining, percent, actual }: RuleProgress & { actual: number }) => {
  const { label, image } = METRICS[rule.metric];
  const isDone = remaining === 0;
  const needed = rule.operator === ">" ? rule.value + 1 : rule.value;

  return (
    <li className="flex items-center gap-3">
      <MetricImage src={image} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="font-semibold text-foreground">{label}</span>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatMetric(rule.metric, actual)} dari {formatMetric(rule.metric, needed)}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className={cn("h-full rounded-full", isDone ? "bg-emerald-500" : "bg-primary")}
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className={cn("mt-1 text-xs", isDone ? "font-semibold text-emerald-600" : "text-muted-foreground")}>
          {isDone ? "Udah terpenuhi" : `${formatMetric(rule.metric, remaining)} lagi`}
        </p>
      </div>
    </li>
  );
};

/** What the user still has to do to reach `level`. */
const ProgressSection = ({ level, stats }: { level: UserLevel; stats: UserLevelMeResponse["stats"] }) => {
  const progress = computeAchievableProgress(level.rules, stats);
  if (progress.length === 0) return null;

  return (
    <SectionCard className="space-y-4 p-4">
      <h2 className="text-base font-bold text-foreground">Menuju {level.name}</h2>
      <ul className="space-y-4">
        {progress.map((item) => (
          <ProgressRow key={`${item.rule.metric}-${item.rule.value}`} {...item} actual={stats[item.rule.metric]} />
        ))}
      </ul>
    </SectionCard>
  );
};

const StatsSection = ({ stats }: { stats: UserLevelMeResponse["stats"] }) => (
  <SectionCard className="space-y-3 p-4">
    <h2 className="text-base font-bold text-foreground">Aktivitas kamu</h2>
    <dl className="grid grid-cols-3 divide-x divide-slate-100 text-center">
      {METRIC_KEYS.map((metric) => (
        <div key={metric} className="flex min-w-0 flex-col-reverse px-2">
          <dt className="truncate text-xs text-muted-foreground">{METRICS[metric].label}</dt>
          <dd className="truncate text-base font-bold text-foreground tabular-nums">{formatMetric(metric, stats[metric])}</dd>
        </div>
      ))}
    </dl>
  </SectionCard>
);

/** New benefits first; the ones already in the previous level come after, so the step up is clear. */
const BenefitsSection = ({
  level,
  previousLevel,
  isUnlocked,
  ownedBenefits,
}: {
  level: UserLevel;
  previousLevel?: UserLevel;
  isUnlocked: boolean;
  /** Benefits of the user's own level: theirs already, also when a higher level lists them. */
  ownedBenefits: string[];
}) => {
  if (level.benefits.length === 0) return null;
  const previous = new Set(previousLevel?.benefits);
  const fresh = level.benefits.filter((benefit) => !previous.has(benefit));
  const carried = level.benefits.filter((benefit) => previous.has(benefit));

  const renderList = (benefits: string[]) => (
    <ul className="space-y-2">
      {benefits.map((benefit) => (
        <li key={benefit} className="flex items-start gap-2 text-sm text-foreground">
          {isUnlocked || ownedBenefits.includes(benefit) ? (
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={3} aria-hidden />
          ) : (
            <LockMiniIcon className="mt-px h-[18px] w-[18px] -ml-px" />
          )}
          <span className="min-w-0 break-words">{benefit}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <SectionCard className="space-y-3 p-4">
      <h2 className="text-base font-bold text-foreground">
        {isUnlocked ? "Yang kamu dapat" : "Yang bakal kamu dapat"}
      </h2>
      {fresh.length > 0 && renderList(fresh)}
      {carried.length > 0 && (
        <div className={cn("space-y-2", fresh.length > 0 && "border-t border-slate-100 pt-3")}>
          <p className="text-xs text-muted-foreground">Dari level sebelumnya</p>
          {renderList(carried)}
        </div>
      )}
    </SectionCard>
  );
};

const LevelInfoSheet = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
  <BottomSheet isOpen={isOpen} onClose={onClose} title="Tentang level">
    <div className="space-y-4">
      <p className="text-sm text-foreground">Level kamu naik otomatis dari aktivitas di Split Bill. Yang dihitung:</p>
      <ul className="space-y-3">
        {METRIC_KEYS.map((metric) => (
          <li key={metric} className="flex items-center gap-3">
            <MetricImage src={METRICS[metric].image} />
            <span className="min-w-0 text-sm font-semibold text-foreground">{METRICS[metric].info}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Tiap level punya syarat dan keuntungan sendiri. Pilih levelnya, atau geser gambarnya, buat lihat level lain.
      </p>
    </div>
  </BottomSheet>
);

const LevelSkeleton = ({ onInfo }: { onInfo: () => void }) => (
  <div className={cn("space-y-4", FLAT_GAP)} aria-busy="true" aria-label="Memuat level">
    <div className={cn(HERO_CLASS, LEVEL_GLOW, "bg-primary")}>
      <TopBar onInfo={onInfo} />
      <div className="flex min-h-40 items-center gap-6 pl-3 sm:min-h-36">
        <div className="h-28 w-28 shrink-0 animate-pulse rounded-full bg-white/50 motion-reduce:animate-none" />
        <div className="flex-1 animate-pulse space-y-2.5 motion-reduce:animate-none">
          <div className="h-3 w-24 rounded-full bg-white/50" />
          <div className="h-5 w-36 max-w-full rounded-full bg-white/50" />
          <div className="h-3 w-full rounded-full bg-white/50" />
        </div>
      </div>
    </div>
    <SectionCard className="flex justify-around p-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col items-center gap-2 pb-2.5 pt-2.5">
          <div className={cn("h-12 w-12 rounded-full", PULSE)} />
          <div className={cn("h-3 w-12 rounded-full", PULSE)} />
        </div>
      ))}
    </SectionCard>
    <SectionCard className="space-y-5 p-4">
      <div className={cn("h-4 w-36 rounded-full", PULSE)} />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className={cn("h-9 w-9 shrink-0 rounded-[8px]", PULSE)} />
          <div className="flex-1 space-y-2">
            <div className={cn("h-3 w-24 rounded-full", PULSE)} />
            <div className={cn("h-1.5 w-full rounded-full", PULSE)} />
          </div>
        </div>
      ))}
    </SectionCard>
  </div>
);

const LevelMessage = ({ isError, onRetry }: { isError: boolean; onRetry: () => void }) => (
  <SectionCard className="flex flex-col items-center px-6 py-10 text-center">
    {isError ? <BillNotFoundSpot className="h-28 w-28" /> : <EmptyReceiptSpot className="h-28 w-28" />}
    <h1 className="mt-2 text-lg font-bold text-foreground">{isError ? "Gagal memuat level" : "Belum ada level"}</h1>
    <p className="mt-1 max-w-[300px] text-sm text-muted-foreground">
      {isError ? "Cek koneksi internet kamu, lalu coba lagi." : "Level lagi disiapkan. Coba cek lagi nanti."}
    </p>
    {isError && (
      <Button onClick={onRetry} className="mt-5 h-12 w-full max-w-[300px] font-bold">
        Coba lagi
      </Button>
    )}
  </SectionCard>
);

export function LevelDetailPanel() {
  /** null while loading */
  const [data, setData] = useState<{ levels: UserLevel[]; me: UserLevelMeResponse } | null>(null);
  const [hasError, setHasError] = useState(false);
  /** Bumped by "Coba lagi" to load again. */
  const [attempt, setAttempt] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isClaiming, setIsClaiming] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const setHeaderColor = useUIStore((state) => state.setHeaderColor);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchLevels(), fetchMyLevel()])
      .then(([levelsRes, me]) => {
        if (cancelled) return;
        const levels = [...levelsRes].sort((a, b) => a.order - b.order);
        setData({ levels, me });
        setActiveIndex(Math.max(0, levels.findIndex((level) => level.id === me.currentLevel?.id)));
      })
      .catch((err) => {
        console.warn("Failed to load level data:", err);
        if (!cancelled) setHasError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const level = data?.levels[activeIndex];
  const heroColor = level && LEVEL_THEMES[getLevelThemeIndex(level.order)].heroColor;

  // The app header takes the color of the level on screen
  useEffect(() => {
    if (!heroColor) return;
    setHeaderColor(heroColor);
    return () => setHeaderColor(null);
  }, [heroColor, setHeaderColor]);

  // So does the browser chrome (address/status bar), on mobile web only
  useEffect(() => {
    if (!heroColor || !window.matchMedia("(max-width: 1023px)").matches) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const original = meta?.getAttribute("content");
    meta?.setAttribute("content", heroColor);
    return () => {
      if (original) meta?.setAttribute("content", original);
    };
  }, [heroColor]);

  const goToIndex = (index: number) => {
    const clamped = Math.max(0, Math.min((data?.levels.length ?? 1) - 1, index));
    if (clamped === activeIndex) return;
    setDirection(clamped > activeIndex ? 1 : -1);
    setActiveIndex(clamped);
  };

  const handleSwipe = ({ offset }: PanInfo) => {
    if (Math.abs(offset.x) >= SWIPE_THRESHOLD) goToIndex(activeIndex + (offset.x < 0 ? 1 : -1));
  };

  const handleClaim = async (levelId: string) => {
    setIsClaiming(true);
    try {
      await claimLevelReward(levelId);
    } catch (err) {
      toast.error((err instanceof Error && err.message) || "Gagal klaim hadiah. Coba lagi.");
      setIsClaiming(false);
      return;
    }
    setData(
      (prev) =>
        prev && {
          ...prev,
          me: {
            ...prev.me,
            achievements: prev.me.achievements.map((a) => (a.levelId === levelId ? { ...a, claimed: true } : a)),
          },
        },
    );
    setIsClaiming(false);
    // A reward can add quota (freeScanCount) that other pages read from the auth
    // store. Not the store's own getCurrentUser: its loading state makes
    // ProtectedRoute swap the whole page for a loader, and a failure signs out.
    getCurrentUser()
      .then((user) => {
        useAuthStore.setState({ user });
        localStorage.setItem("currentUser", JSON.stringify(user));
      })
      .catch((err) => console.warn("Failed to refresh user after claim:", err));
  };

  const retry = () => {
    setHasError(false);
    setAttempt((n) => n + 1);
  };

  const openInfo = () => setIsInfoOpen(true);
  const hasMessage = hasError || (data !== null && !level);

  const renderContent = () => {
    if (hasError) return <LevelMessage isError onRetry={retry} />;
    if (!data) return <LevelSkeleton onInfo={openInfo} />;
    if (!level) return <LevelMessage isError={false} onRetry={retry} />;

    const { levels, me } = data;
    const status = getStatus(level, me);
    const isUnlocked = status === "current" || status === "achieved";
    const achievement = me.achievements.find((a) => a.levelId === level.id);
    // On their own level, people want to know what the next one takes
    const target = status === "current" ? me.nextLevel : isUnlocked ? null : level;

    return (
      <div className={cn("space-y-4", FLAT_GAP)}>
        <LevelHero
          level={level}
          status={status}
          direction={direction}
          onSwipe={handleSwipe}
          onInfo={openInfo}
        />
        {levels.length > 1 && <LevelPicker levels={levels} activeIndex={activeIndex} me={me} onSelect={goToIndex} />}
        {achievement && achievement.rewardsSnapshot.length > 0 && (
          <RewardSection achievement={achievement} isClaiming={isClaiming} onClaim={() => handleClaim(level.id)} />
        )}
        {target ? <ProgressSection level={target} stats={me.stats} /> : <StatsSection stats={me.stats} />}
        <BenefitsSection
          level={level}
          previousLevel={levels[activeIndex - 1]}
          isUnlocked={isUnlocked}
          ownedBenefits={me.currentLevel?.benefits ?? []}
        />
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* A hero, loading or not, brings its own top bar and touches the header */}
      <div className={cn("space-y-3", MEMBER_PANEL_BLEED, !hasMessage && "max-sm:pt-0")}>
        {hasMessage && <TopBar onInfo={openInfo} />}
        <FlatSectionsProvider>{renderContent()}</FlatSectionsProvider>
      </div>
      <LevelInfoSheet isOpen={isInfoOpen} onClose={() => setIsInfoOpen(false)} />
    </MotionConfig>
  );
}
