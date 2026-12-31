"use client";

import React, { useEffect, useState } from "react";
import { useSplitBillChatStore } from "@/store/useSplitBillChatStore";
import { trackChatBill } from "@/lib/gtag";
import { cn } from "@/lib/utils";

interface ChatAgentFABProps {
  bottomClass?: string;
}

const LABEL_DELAY_MS = 700;
const LABEL_VISIBLE_MS = 4000;
// "Split lewat chat" introduces the button once per device; an unfinished chat
// shows its own label on every load.
const LABEL_SEEN_KEY = "sb-chat-label-seen";
const labelSeen = () => {
  try {
    return localStorage.getItem(LABEL_SEEN_KEY) === "1";
  } catch {
    return false;
  }
};
const markLabelSeen = () => {
  try {
    localStorage.setItem(LABEL_SEEN_KEY, "1");
  } catch {
    // storage blocked: the label may show again, which is harmless
  }
};

/**
 * Opens the split bill chat. A tab on the screen edge, at most 41px wide, so it
 * only ever covers the chevron column of a list row (44px), never the amounts.
 */
export function ChatAgentFAB({ bottomClass = "bottom-24" }: ChatAgentFABProps) {
  const { openChat, isOpen, step, messages } = useSplitBillChatStore();
  const [showLabel, setShowLabel] = useState(false);

  // Session is active if there are messages and the flow isn't finished
  const hasActiveSession = messages.length > 0 && step !== "DONE";

  useEffect(() => {
    if (isOpen || (!hasActiveSession && labelSeen())) return;
    const showTimer = setTimeout(() => {
      setShowLabel(true);
      if (!hasActiveSession) markLabelSeen();
    }, LABEL_DELAY_MS);
    const hideTimer = setTimeout(() => setShowLabel(false), LABEL_DELAY_MS + LABEL_VISIBLE_MS);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      setShowLabel(false);
    };
  }, [hasActiveSession, isOpen]);

  if (isOpen) return null;

  const handleOpen = () => {
    const pathname = window.location.pathname;
    const wizardStepParam = new URLSearchParams(window.location.search).get("step");
    const wizardStep = wizardStepParam ? parseInt(wizardStepParam, 10) : undefined;

    trackChatBill.open({
      referrer_page: pathname,
      ...(pathname === "/split-bill" && wizardStep ? { wizard_step: wizardStep } : {}),
    });
    openChat();
  };

  const label = hasActiveSession ? "Lanjutkan chat" : "Split lewat chat";

  return (
    <button
      type="button"
      onClick={handleOpen}
      aria-label={hasActiveSession ? "Lanjutkan chat split bill" : label}
      className={cn(
        "fixed right-0 z-[45] flex h-11 cursor-pointer items-center rounded-l-full border border-r-0 border-slate-200 bg-white px-1 shadow-md transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary",
        bottomClass,
      )}
    >
      <span className="relative h-8 w-8 shrink-0">
        <img
          src="/img/agent-billy.webp"
          alt=""
          className="h-full w-full rounded-full bg-slate-100 object-cover"
        />
        {hasActiveSession && (
          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
        )}
      </span>
      {/* 0fr -> 1fr slides the label out without measuring it */}
      <span
        className={cn(
          "grid transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none",
          showLabel ? "grid-cols-[1fr]" : "grid-cols-[0fr]",
        )}
      >
        <span className="overflow-hidden whitespace-nowrap text-xs font-semibold text-foreground">
          <span className="block pl-2 pr-3">{label}</span>
        </span>
      </span>
    </button>
  );
}
