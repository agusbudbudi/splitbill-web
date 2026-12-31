"use client";

import Link from "next/link";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowLeft, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLevelThemeIndex, LEVEL_ICONS, LEVEL_THEMES } from "@/lib/utils/level";
import type { UserLevel } from "@/lib/types/level";

const contentVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 36 : -36, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -36 : 36, opacity: 0 }),
};

interface LegacyLevelHeroProps {
  level: UserLevel;
  isLocked: boolean;
  direction: number;
  total: number;
  activeIndex: number;
  onDotClick: (index: number) => void;
  onSwipe: (info: PanInfo) => void;
}

/**
 * Desain hero lama halaman level. Gak dipakai, kodenya sengaja dipertahankan
 * (bukan dihapus) buat referensi atau kalau mau dibalikin lagi.
 */
export function LegacyLevelHero({
  level,
  isLocked,
  direction,
  total,
  activeIndex,
  onDotClick,
  onSwipe,
}: LegacyLevelHeroProps) {
  const themeIndex = getLevelThemeIndex(level.order);
  const theme = LEVEL_THEMES[themeIndex];
  const iconSrc = level.icon || LEVEL_ICONS[themeIndex];

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.15}
      onDragEnd={(_, info) => onSwipe(info)}
      className={cn(
        "relative overflow-hidden px-5 pt-4 pb-12 touch-pan-y lg:rounded-t-lg",
        theme.accent,
      )}
    >
      <div className="relative z-10 flex items-center justify-between">
        <Link
          href="/member/profile"
          className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shrink-0"
          aria-label="Kembali ke profil"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <span className="text-lg font-black text-white">Level</span>
        <span className="w-9 h-9 shrink-0" />
      </div>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={level.id}
          custom={direction}
          variants={contentVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative z-10"
        >

          <div className="flex flex-col items-center text-center mt-4">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <img
                src={iconSrc}
                alt={level.name}
                className={cn(
                  "w-full h-full object-contain",
                  isLocked && "grayscale opacity-60",
                )}
              />
              {isLocked && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Lock className="w-8 h-8 text-white drop-shadow" />
                </div>
              )}
            </div>

            <h2 className="mt-4 text-2xl font-black tracking-tight text-white">
              {level.name}
            </h2>
            {level.description && (
              <p className="mt-1 text-base text-white/85 max-w-[280px]">
                {level.description}
              </p>
            )}

            <span
              className={cn(
                "mt-4 inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white",
                theme.badge,
              )}
            >
              Level {level.order}
            </span>
          </div>
        </motion.div>
      </AnimatePresence>

      {total > 1 && (
        <div className="relative z-10 mt-4 flex items-center justify-center gap-1.5">
          {Array.from({ length: total }).map((_, dotIndex) => (
            <button
              key={dotIndex}
              type="button"
              aria-label={`Lihat level ke-${dotIndex + 1}`}
              onClick={() => onDotClick(dotIndex)}
              className={cn(
                "h-1.5 rounded-full transition-all cursor-pointer",
                dotIndex === activeIndex ? "w-6 bg-white" : "w-1.5 bg-white/40",
              )}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
