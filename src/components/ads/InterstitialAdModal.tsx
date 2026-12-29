"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Volume2, VolumeX, ChevronRight } from "lucide-react";
import { AdCampaign } from "@/lib/ads/adsConfig";
import { Button } from "@/components/ui/Button";
import { trackAds } from "@/lib/gtag";

interface InterstitialAdModalProps {
  isOpen: boolean;
  ad: AdCampaign | null;
  onClose: () => void;
  /** Where the ad interrupts the flow; sent with every ad_* event */
  placement: string;
}

// ─── Platform detection helpers ──────────────────────────────────────────────

function getYouTubeEmbedUrl(url: string): string | null {
  // Handles:
  //   https://www.youtube.com/watch?v=VIDEO_ID
  //   https://youtu.be/VIDEO_ID
  //   https://www.youtube.com/embed/VIDEO_ID
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&loop=1&playlist=${match[1]}&controls=1&rel=0&modestbranding=1`;
    }
  }
  return null;
}

function getTikTokEmbedUrl(url: string): string | null {
  // Handles: https://www.tiktok.com/@user/video/VIDEO_ID
  const match = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  if (match) {
    return `https://www.tiktok.com/embed/v2/${match[1]}`;
  }
  return null;
}

type VideoRenderMode = "youtube" | "tiktok" | "direct";

function detectVideoMode(url: string): { mode: VideoRenderMode; embedUrl: string } {
  const yt = getYouTubeEmbedUrl(url);
  if (yt) return { mode: "youtube", embedUrl: yt };

  const tt = getTikTokEmbedUrl(url);
  if (tt) return { mode: "tiktok", embedUrl: tt };

  return { mode: "direct", embedUrl: url };
}

// ─── Component ────────────────────────────────────────────────────────────────

export const InterstitialAdModal = ({
  isOpen,
  ad,
  onClose,
  placement,
}: InterstitialAdModalProps) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Reset the countdown during render when a new showing starts. Doing it in an
  // effect left timeLeft at 0 for the first frame, which rendered the finished
  // state (Lanjut / Skip ad) and let a fast tap close the ad at ~0 ms.
  const openAd = isOpen ? ad : null;
  const [prevOpenAd, setPrevOpenAd] = useState<AdCampaign | null>(null);
  if (openAd !== prevOpenAd) {
    setPrevOpenAd(openAd);
    if (openAd) {
      setTimeLeft(openAd.durationSeconds);
      setIsMuted(true);
    }
  }
  // When this showing of the ad started, for watched_ms on ad_closed / ad_abandoned
  const shownAtRef = useRef<number | null>(null);
  // Read inside the abandon listener without re-subscribing every countdown tick
  const isFinishedRef = useRef(false);
  useEffect(() => {
    isFinishedRef.current = timeLeft <= 0;
  }, [timeLeft]);
  const ctaClickedRef = useRef(false);

  useEffect(() => {
    if (!isOpen || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const next = parseFloat((prev - 0.1).toFixed(1));
        return next <= 0 ? 0 : next;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isOpen, timeLeft]);

  // Sync isMuted state → video DOM element (React's `muted` prop is not reactive after mount)
  // Must be before early return to satisfy Rules of Hooks
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Lock the page behind the ad. Restores the previous value rather than clearing
  // it, because this modal can open on top of chat, which holds its own lock.
  const isVisible = isOpen && !!ad;
  useEffect(() => {
    if (!isVisible) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isVisible]);

  // ad_impression once per showing, plus ad_abandoned if the user hides the tab
  // or leaves while the ad is still up (the drop we can't see from step events)
  useEffect(() => {
    if (!isVisible || !ad) return;
    shownAtRef.current = Date.now();
    ctaClickedRef.current = false;
    const base = { adId: ad.id, sponsorName: ad.sponsorName, mediaType: ad.mediaType, placement };
    trackAds.impression(base);

    // A user who switches apps and comes back also sends ad_closed afterwards,
    // so "abandoned without ad_closed" is the real drop. The CTA opens a new tab,
    // which hides this one; that is not an abandon.
    let abandonSent = false;
    const handleLeave = (e: Event) => {
      if (e.type === "visibilitychange" && document.visibilityState === "visible") {
        // Back from the sponsor tab: a later leave counts as an abandon again
        ctaClickedRef.current = false;
        return;
      }
      if (abandonSent || ctaClickedRef.current) return;
      abandonSent = true;
      trackAds.abandoned({
        ...base,
        watchedMs: Date.now() - (shownAtRef.current ?? Date.now()),
        countdownFinished: isFinishedRef.current,
      });
    };
    document.addEventListener("visibilitychange", handleLeave);
    window.addEventListener("pagehide", handleLeave);
    return () => {
      document.removeEventListener("visibilitychange", handleLeave);
      window.removeEventListener("pagehide", handleLeave);
    };
  }, [isVisible, ad, placement]);

  if (!isOpen || !ad) return null;

  const handleClose = (closeMethod: "skip_pill" | "continue_button") => {
    trackAds.closed({
      adId: ad.id,
      sponsorName: ad.sponsorName,
      mediaType: ad.mediaType,
      placement,
      watchedMs: Date.now() - (shownAtRef.current ?? Date.now()),
      closeMethod,
    });
    onClose();
  };

  const isFinished = timeLeft <= 0;
  const hasCta = Boolean(ad.ctaUrl && ad.ctaText);

  const handleCtaClick = (ctaPlacement: "button" | "icon") => {
    ctaClickedRef.current = true;
    trackAds.ctaClick({
      adId: ad.id,
      sponsorName: ad.sponsorName,
      mediaType: ad.mediaType,
      ctaPlacement,
      placement,
    });
  };
  const progressPercent = ((ad.durationSeconds - timeLeft) / ad.durationSeconds) * 100;

  const handleToggleMute = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMuted((prev) => !prev);
  };

  // Determine how to render the video
  const videoInfo = ad.mediaType === "video" ? detectVideoMode(ad.mediaUrl) : null;
  const isEmbedVideo = videoInfo && videoInfo.mode !== "direct";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-background overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative w-full h-full max-w-[600px] bg-background flex flex-col justify-between"
        >
          {/* ── Header: progress bar + floating chips over the media ── */}
          {/* pointer-events-none so embedded player controls under the gaps stay tappable */}
          <div
            className="absolute top-0 inset-x-0 z-30 flex flex-col pointer-events-none"
            style={{ paddingTop: "env(safe-area-inset-top)" }}
          >
            {/* ── Progress bar ── */}
            <div className="relative h-1 bg-black/20">
              <motion.div
                className="absolute left-0 top-0 bottom-0 bg-primary"
                style={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.1, ease: "linear" }}
              />
            </div>

            <div className="flex items-center justify-end gap-3 p-3">
              {/* Countdown spinner OR "Skip ad" pill to close */}
              {!isFinished ? (
                <div className="flex items-center gap-2 shrink-0 px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold shadow-[0_4px_20px_rgba(0,0,0,0.08)] pointer-events-auto">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin" />
                  <span>{Math.ceil(timeLeft)}s</span>
                </div>
              ) : (
                <button
                  onClick={() => handleClose("skip_pill")}
                  className="shrink-0 px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:bg-slate-50 active:scale-95 transition-all cursor-pointer pointer-events-auto"
                  aria-label="Tutup iklan"
                >
                  Skip ad
                </button>
              )}
            </div>
          </div>

          {/* ── Ad Media ── */}
          <div className="absolute inset-0 w-full h-full bg-background z-10 overflow-hidden flex items-start justify-center opacity-100">
            {ad.mediaType === "video" && videoInfo ? (
              isEmbedVideo ? (
                /* ── iframe for YouTube / TikTok ── */
                <div className="relative w-full h-full">
                  <iframe
                    src={videoInfo.embedUrl}
                    title={ad.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                    style={{ aspectRatio: "unset" }}
                  />
                </div>
              ) : (
                /* ── Native <video> for direct URLs ── */
                <div className="relative w-full h-full flex items-start justify-center">
                  <video
                    ref={videoRef}
                    src={videoInfo.embedUrl}
                    autoPlay
                    muted
                    playsInline
                    loop
                    className="w-full h-auto object-contain"
                  />
                </div>
              )
            ) : (
              /* ── Image ── */
              <img
                src={ad.mediaUrl}
                alt={ad.title}
                className="w-full h-auto object-contain"
              />
            )}


          </div>

          {/* Spacer */}
          <div className="flex-grow z-10" />

          {/* ── Bottom panel ── */}
          <div
            className="relative z-20 w-full bg-card rounded-t-md shadow-[0_-10px_36px_rgba(0,0,0,0.2)] pt-5 px-5 flex flex-col gap-3"
            style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
          >
            {/* Mute / unmute button — anchored to the card so it stays just above
                it when the card grows as the Lanjut button appears */}
            {ad.mediaType === "video" && videoInfo && !isEmbedVideo && (
              <button
                onClick={handleToggleMute}
                className="absolute bottom-full right-4 mb-3 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all cursor-pointer"
                aria-label={isMuted ? "Unmute video" : "Mute video"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}

            {/* Title & description — only shown if provided */}
            {(ad.sponsorName || ad.title || ad.description || (hasCta && isFinished)) && (
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1.5 text-left">
                  {ad.sponsorName && (
                    <p className="text-[11px] font-semibold text-muted-foreground leading-none truncate">
                      Sponsor ·{" "}
                      <span className="font-bold text-blue-600 dark:text-blue-400">
                        {ad.sponsorName}
                      </span>
                    </p>
                  )}
                  {ad.title && (
                    <h3 className="text-sm sm:text-base font-black text-foreground leading-snug tracking-tight">
                      {ad.title}
                    </h3>
                  )}
                  {ad.description && (
                    <p className="text-xs text-muted-foreground font-semibold leading-snug line-clamp-2">
                      {ad.description}
                    </p>
                  )}
                </div>

                {/* CTA shrinks to an icon once Lanjut takes the main button spot */}
                {hasCta && isFinished && (
                  <a
                    href={ad.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleCtaClick("icon")}
                    aria-label={ad.ctaText}
                    title={ad.ctaText}
                    className="shrink-0 w-8 h-8 rounded-full border border-primary/30 bg-card text-primary hover:bg-primary/5 active:scale-95 transition-all flex items-center justify-center"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            {/* Full CTA button — only until the countdown finishes */}
            {hasCta && !isFinished && (
              <a
                href={ad.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleCtaClick("button")}
                className="block w-full"
              >
                <Button
                  variant="outline"
                  className="w-full h-11 rounded-sm text-sm font-black bg-card text-primary border-primary/30 transition-all flex items-center justify-center gap-2"
                >
                  <span>{ad.ctaText}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </a>
            )}

            {/* Close button — appears only when countdown finishes */}
            {isFinished && (
              <div className="flex justify-center items-center">
                <Button
                  onClick={() => handleClose("continue_button")}
                  className="w-full h-11 rounded-sm bg-blue-600 hover:bg-blue-500 text-white text-sm font-black shadow-lg shadow-blue-600/20 hover:scale-101 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Lanjut
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
