import { sendGAEvent } from "@next/third-parties/google";
import {
  capturePostHog,
  identifyPostHogUser,
  resetPostHogUser,
  setPostHogUserProperties,
} from "@/lib/posthog";

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

/**
 * Log a custom event to Google Analytics
 * @param eventName Name of the event
 * @param eventParams Additional parameters for the event
 */
export const trackEvent = (eventName: string, eventParams?: Record<string, any>) => {
  if (typeof window === "undefined") return;
  // Log in dev even though GA itself is not loaded there (see app/layout.tsx)
  if (process.env.NODE_ENV === "development") {
    console.log(`[GA Event]: ${eventName}`, eventParams);
  }
  if (window.gtag && GA_MEASUREMENT_ID) {
    window.gtag("event", eventName, eventParams);
  }
  // Every GA event is mirrored to PostHog (no-op when PostHog is off)
  capturePostHog(eventName, eventParams);
};

/**
 * Read the GA client ID from the _ga cookie so the backend can attribute
 * server-sent events (Measurement Protocol) to this browser
 */
export const getGaClientId = (): string | undefined => {
  if (typeof document === "undefined") return undefined;
  return document.cookie.match(/(?:^|;\s*)_ga=GA\d+\.\d+\.(\d+\.\d+)/)?.[1];
};

/**
 * Identify user with User-ID and set base properties
 * @param userId Unique identifier for the user
 * @param properties Additional user properties
 */
export const identifyUser = (userId: string, properties?: Record<string, any>) => {
  identifyPostHogUser(userId, properties);
  if (typeof window !== "undefined" && window.gtag) {
    if (process.env.NODE_ENV === "development") {
      console.log(`[GA Identify]: ${userId}`, properties);
    }
    window.gtag("set", {
      user_id: userId,
      uid: userId,
    });
    window.gtag("config", GA_MEASUREMENT_ID!, {
      user_id: userId,
      uid: userId,
    });
    if (properties) {
      setUserProperties(properties);
    }
  }
};

/**
 * Clear user identification (on logout)
 */
export const clearUser = () => {
  resetPostHogUser();
  if (typeof window !== "undefined" && window.gtag) {
    if (process.env.NODE_ENV === "development") {
      console.log("[GA Clear User]");
    }
    window.gtag("set", {
      user_id: null,
      uid: null,
    });
    window.gtag("config", GA_MEASUREMENT_ID!, {
      user_id: null,
    });
  }
};

/**
 * Set user properties
 * @param properties Key-value pairs of user attributes
 */
export const setUserProperties = (properties: Record<string, any>) => {
  setPostHogUserProperties(properties);
  if (typeof window !== "undefined" && window.gtag) {
    if (process.env.NODE_ENV === "development") {
      console.log("[GA User Properties]:", properties);
    }
    window.gtag("set", "user_properties", properties);
  }
};

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

/**
 * Predefined Event Trackers for Consistency
 */
export const trackAuth = {
  login: () => trackEvent("user_login", { method: "email" }),
  signUp: () => trackEvent("user_signup", { method: "email" }),
  googleLoginClicked: () => trackEvent("user_login_click", { method: "google" }),
  googleLoginSuccess: () => trackEvent("user_login", { method: "google" }),
  googleLoginFailed: (reason?: string) => trackEvent("user_login_failed", { method: "google", reason }),
  googleRegistrationSuccess: () => trackEvent("user_signup", { method: "google" }),
  logoutSuccess: () => trackEvent("user_logout"),
};

export const trackSubscription = {
  viewPlans: () => trackEvent("subscription_plans_viewed"),
  /** Only fire from the subscription page itself, so the checkout funnel stays clean */
  initiateCheckout: (planId: string) =>
    trackEvent("checkout_initiated", { plan_id: planId, entry_point: "subscription_page" }),
  /**
   * Upgrade/sign-up prompts (quota barriers, import gate). These used to also
   * fire checkout_initiated, which mixed them into the subscription funnel.
   */
  premiumFeatureClick: (featureName: string) => trackEvent("premium_feature_click", { feature_name: featureName }),
};

export type AIScanErrorType = "quota_limit" | "ai_failed" | "network" | "unknown";

export const trackSplitBill = {
  start: () => trackEvent("bill_funnel_start", { flow_type: "wizard" }),
  stepComplete: (
    stepNumber: number,
    stepName: string,
    /** Tab active when leaving step 2: the real AI vs manual split of users who move on */
    inputMethod?: "ai" | "manual",
  ) =>
    trackEvent("bill_step_completed", {
      flow_type: "wizard",
      step_number: stepNumber,
      step_name: stepName,
      // "method" is the registered "ai/manual" dimension, shared with bill_input_method
      ...(inputMethod && { method: inputMethod }),
    }),
  aiScan: (
    status: "start" | "success" | "error", 
    retryCount?: number, 
    source?: "camera" | "gallery",
    duration?: number,
    itemCount?: number,
    errorType?: AIScanErrorType
  ) => {
    if (status === "start") {
      trackEvent("bill_scan_started", {
        flow_type: "wizard",
        image_source: source || "unknown"
      });
    } else {
      trackEvent("bill_scan_completed", {
        flow_type: "wizard",
        status,
        retry_count: retryCount || 0,
        image_source: source || "unknown",
        duration_ms: duration,
        item_count: itemCount,
        // Separates the guest quota (429) from real AI failures
        ...(status === "error" && { error_type: errorType || "unknown" }),
      });
    }
  },
  aiImport: (itemCount: number, merchantName: string | undefined, authState: "login" | "guest") =>
    trackEvent("bill_scan_imported", {
      flow_type: "wizard",
      item_count: itemCount,
      merchant_name: merchantName,
      has_merchant: !!merchantName,
      // Guests can import since the sign-up gate was removed; split the two
      auth_state: authState,
    }),
  selectImage: (source: "camera" | "gallery") => trackEvent("bill_image_selected", { flow_type: "wizard", image_source: source }),
  removeImage: () => trackEvent("bill_image_removed", { flow_type: "wizard" }),
  quickPickActivity: (name: string) => trackEvent("bill_quick_pick_activity", { flow_type: "wizard", activity_name: name }),
  calculate: (params: { total_amount: number; num_participants: number }) => 
    trackEvent("bill_calculated", { 
      flow_type: "wizard",
      total_amount: params.total_amount,
      currency: "IDR",
      participant_count: params.num_participants
    }),
  autofillView: (name: string) => trackEvent("bill_autofill_view", { flow_type: "wizard", name }),
  /** Fire only on a user switch, never for the default tab on mount */
  inputMethod: (
    method: "ai" | "manual",
    /** "tab" = user tapped the tab, "scan_form" = a manual link inside the AI scan form (quota barrier or failed scan; bill_scan_fallback_manual tells which) */
    trigger: "tab" | "scan_form" = "tab",
    // No "from": with two tabs it is always the other one. trigger goes in the
    // registered entry_point dimension (GA4 custom dimensions are near the 50 cap).
  ) => trackEvent("bill_input_method", { flow_type: "wizard", method, entry_point: trigger }),
  save: (params: { total_amount: number; num_participants: number; num_items: number; activity_name: string }) => 
    trackEvent("bill_created", { 
      flow_type: "wizard",
      total_amount: params.total_amount,
      currency: "IDR",
      participant_count: params.num_participants,
      item_count: params.num_items,
      activity_name: params.activity_name
    }),
  share: (method: "share_api" | "copy_link" | "download_image" | "share_button", id: string) => 
    trackEvent("bill_shared", { flow_type: "wizard", share_method: method, bill_id: id }),
  reEntry: () => trackEvent("bill_re_entry", { flow_type: "wizard" }),
  monitorStatus: (id?: string) => trackEvent("bill_monitor_status_click", { flow_type: "wizard", bill_id: id }),
  validationError: (step: number, errorMessage: string) => 
    trackEvent("bill_validation_error", { flow_type: "wizard", step, error_message: errorMessage }),
  restart: () => trackEvent("bill_restart", { flow_type: "wizard" }),
  /** "Isi manual aja" under a failed scan: the user gives up on AI for this receipt */
  scanFallbackManual: (errorType: AIScanErrorType) =>
    trackEvent("bill_scan_fallback_manual", { flow_type: "wizard", error_type: errorType }),
  /** "Bagi rata ke semua" on the unsplit-items banner in step 2 */
  bulkAssign: (itemCount: number, participantCount: number) =>
    trackEvent("bill_bulk_assign", {
      flow_type: "wizard",
      item_count: itemCount,
      participant_count: participantCount,
    }),
  toggleDetails: (isOpen: boolean) =>
    trackEvent("bill_toggle_person_details", { flow_type: "wizard", is_open: isOpen }),
};

export const trackPublic = {
  openBill: (billId: string) => trackEvent("bill_open_public", { bill_id: billId }),
  acquisitionCtaClick: (params: {
    billId: string;
    placement: "top" | "bottom";
    participantCount: number;
    prefilled: boolean;
  }) =>
    trackEvent("bill_public_cta_click", {
      bill_id: params.billId,
      placement: params.placement,
      participant_count: params.participantCount,
      prefilled: params.prefilled,
    }),
};

export const trackSocial = {
  addFriend: () => trackEvent("social_add_friend"),
  useSuggestion: (type: "friend" | "group") => trackEvent("social_use_suggestion", { type }),
  /** Managing saved friends/circles from the wizard (the /member/friends page was removed). */
  manage: (action: "open" | "edit_friend" | "delete_friend" | "create_group" | "edit_group" | "delete_group") =>
    trackEvent("social_manage", { type: action }), // "type" = registered dimension
  tutorialComplete: () => trackEvent("tutorial_complete"),
};

export const trackGeneral = {
  appEntry: () => trackEvent("app_entry"),
  viewHistory: () => trackEvent("history_viewed"),
  reviewBannerClick: () => trackEvent("review_banner_click"),
  reviewBannerClose: () => trackEvent("review_banner_close"),
};

export const trackWallet = {
  addMethodInitiate: () => trackEvent("payment_method_add_started"),
  /** Step 1 of the add sheet: which provider was tapped and from where. */
  selectProvider: (provider: string, type: string, source: "grid" | "other_list" | "custom") =>
    trackEvent("payment_method_provider_selected", { provider, method_type: type, entry_point: source }),
  addMethod: (type: string, provider?: string, prefilledName?: boolean) =>
    trackEvent("payment_method_added", {
      method_type: type,
      ...(provider ? { provider } : {}),
      ...(prefilledName !== undefined ? { prefilled: prefilledName } : {}),
    }),
  selectPaymentMethod: (id: string, isSelected: boolean) => 
    trackEvent("payment_method_selected", { method_id: id, is_selected: isSelected }),
  copyAccount: (provider: string) => trackEvent("payment_method_account_copied", { provider }),
  /** scope = provider name for one card, "all_methods" for the share-all button. */
  shareAccount: (scope: string, count: number) =>
    trackEvent("payment_method_shared", { provider: scope, method_count: count }),
  removeMethod: (type: string) => trackEvent("payment_method_removed", { method_type: type }),
  /** Closed the add sheet without saving. stage = how far the user got. */
  dropOff: (stage?: "pick_provider" | "form_empty" | "form_partial") =>
    trackEvent("payment_method_drop_off", stage ? { step: stage } : undefined),
};

export const trackMarketing = {
  setSocialEngagement: (bestiesCount: number) => setUserProperties({ besties_count: bestiesCount }),
  setUsageIntensity: (totalBills: number) => setUserProperties({ total_bills_created: totalBills }),
};

type AdEventBase = {
  adId: string;
  sponsorName: string;
  mediaType: "image" | "video";
  /** Where the interstitial interrupts the flow, e.g. "wizard_step3_to_4" */
  placement: string;
};

const adParams = (p: AdEventBase) => ({
  ad_id: p.adId,
  sponsor_name: p.sponsorName,
  media_type: p.mediaType,
  placement: p.placement,
});

export const trackAds = {
  /** Interstitial became visible */
  // Not "ad_impression": GA4 reserves that name and drops it silently (0 rows in BigQuery export)
  impression: (params: AdEventBase) => trackEvent("interstitial_shown", adParams(params)),
  /** User dismissed it through Skip ad / Lanjut and continued the flow */
  closed: (params: AdEventBase & { watchedMs: number; closeMethod: "skip_pill" | "continue_button" }) =>
    trackEvent("ad_closed", {
      ...adParams(params),
      watched_ms: params.watchedMs,
      method: params.closeMethod, // registered "method" dimension; filter by event
    }),
  /** Tab hidden or page left while the ad was still on screen */
  /** No countdown flag: compare watched_ms with the ad's countdown instead (dimension slots are scarce) */
  abandoned: (params: AdEventBase & { watchedMs: number }) =>
    trackEvent("ad_abandoned", {
      ...adParams(params),
      watched_ms: params.watchedMs,
    }),
  ctaClick: (
    params: AdEventBase & {
      /** "button" while the countdown runs, "icon" once Lanjut has replaced it */
      ctaPlacement: "button" | "icon";
    },
  ) =>
    trackEvent("ad_cta_click", {
      ...adParams(params),
      cta_placement: params.ctaPlacement,
    }),
};

/**
 * Chat Split Bill (Agent Billy) event trackers
 * Prefix: chat_ -> Standardized under bill_* events with flow_type: "chat"
 */
export const trackChatBill = {
  open: (params: {
    referrer_page: string;
    wizard_step?: number;
  }) => trackEvent("bill_funnel_start", { 
    flow_type: "chat", 
    entry_point: params.referrer_page, 
    wizard_step: params.wizard_step 
  }),

  friendsConfirmed: (params: { participant_count: number }) =>
    trackEvent("bill_friends_confirmed", { 
      flow_type: "chat", 
      participant_count: params.participant_count 
    }),

  scanImageSelected: (source: "camera" | "gallery") =>
    trackEvent("bill_scan_started", { flow_type: "chat", image_source: source }),

  scanStarted: (params: { source: "camera" | "gallery" | "unknown" }) =>
    trackEvent("bill_scan_started", { flow_type: "chat", image_source: params.source }),

  scanFallbackManual: () => trackEvent("bill_scan_fallback_manual", { flow_type: "chat" }),

  scanRetried: (params: { source: "camera" | "gallery" | "unknown" }) =>
    trackEvent("bill_scan_retry", { flow_type: "chat", image_source: params.source }),

  scanReset: () => trackEvent("bill_scan_reset", { flow_type: "chat" }),

  scanAccepted: (params: {
    item_count: number;
    additional_item_count: number;
    has_merchant: boolean;
  }) => trackEvent("bill_scan_completed", { 
    flow_type: "chat", 
    status: "success",
    item_count: params.item_count,
    additional_item_count: params.additional_item_count,
    has_merchant: params.has_merchant
  }),

  itemsAssigned: (params: { total_items: number }) =>
    trackEvent("bill_items_assigned", { 
      flow_type: "chat", 
      item_count: params.total_items 
    }),

  taxMethodConfirmed: (params: {
    additional_item_count: number;
    methods: string;
  }) => trackEvent("bill_tax_confirmed", { 
    flow_type: "chat", 
    additional_item_count: params.additional_item_count,
    tax_methods: params.methods
  }),

  activityConfirmed: (params: {
    activity_name: string;
    used_quick_pick: boolean;
    quick_pick_value?: string;
  }) => trackEvent("bill_activity_confirmed", { 
    flow_type: "chat", 
    activity_name: params.activity_name,
    used_quick_pick: params.used_quick_pick,
    quick_pick_value: params.quick_pick_value
  }),

  paymentSkipped: () => trackEvent("bill_payment_skipped", { flow_type: "chat" }),

  paymentSaved: (params: {
    method_count: number;
    method_names: string;
  }) => trackEvent("bill_payment_saved", { 
    flow_type: "chat", 
    method_count: params.method_count,
    method_names: params.method_names
  }),

  paymentAddClicked: () => trackEvent("bill_payment_add_clicked", { flow_type: "chat" }),

  summaryViewed: (params: { auth_state: "login" | "non_login" }) =>
    trackEvent("bill_created", { 
      flow_type: "chat", 
      auth_state: params.auth_state 
    }),

  restarted: () => trackEvent("bill_restart", { flow_type: "chat" }),

  reviewSent: (params: {
    rating: number;
    auth_state: "login" | "non_login";
  }) => trackEvent("bill_review_sent", { 
    flow_type: "chat", 
    rating: params.rating,
    auth_state: params.auth_state
  }),

  headerRefreshClicked: (params: { current_step: string }) =>
    trackEvent("bill_header_refresh_clicked", { flow_type: "chat", current_step: params.current_step }),

  closed: (params: { at_step: string }) =>
    trackEvent("bill_funnel_closed", { flow_type: "chat", at_step: params.at_step }),
};

/**
 * Split Bill Liburan landing page (/split-bill-liburan) event trackers
 */
export const trackLiburanLP = {
  view: (params: { utm_source?: string | null; utm_medium?: string | null; utm_campaign?: string | null }) =>
    trackEvent("liburan_lp_view", {
      utm_source: params.utm_source || undefined,
      utm_medium: params.utm_medium || undefined,
      utm_campaign: params.utm_campaign || undefined,
    }),
  ctaClick: (position: "hero" | "penutup" | "mockup") => trackEvent("liburan_lp_cta_click", { position }),
  scrollDepth: (depth: 25 | 50 | 75 | 100) => trackEvent("liburan_lp_scroll_depth", { depth }),
};

/**
 * Split Bill "Cara Pakai" page (/split-bill/cara-pakai) event trackers
 */
export const trackCaraPakaiLP = {
  ctaClick: (feature: string, position: "hero" | "killer-feature" | "feature-card" | "cara-pakai-link") =>
    trackEvent("cara_pakai_lp_cta_click", { feature, position }),
};
