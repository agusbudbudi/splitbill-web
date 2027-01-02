"use client";

import { useEffect } from "react";
import { initPostHog } from "@/lib/posthog";

/** Boots PostHog once the browser is idle (see lib/posthog.ts). */
export function PostHogInit() {
  useEffect(() => {
    initPostHog();
  }, []);
  return null;
}
