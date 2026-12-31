"use client";

import { useState, useEffect, useCallback } from "react";
import { apiClient, type ApiError } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/constants";

const REVIEW_COOLDOWN_HOURS = 1;
const REVIEW_COOLDOWN_MS = REVIEW_COOLDOWN_HOURS * 60 * 60 * 1000;
const LAST_SUBMISSION_KEY = "lastReviewSubmission";

export interface ReviewData {
  rating: number;
  name: string;
  review: string;
  contactPermission: boolean;
  email?: string | null;
  phone?: string | null;
}

export interface Review extends ReviewData {
  id: string;
  createdAt: string;
  updatedAt: string;
  showOnLanding?: boolean;
  /** Reviewer's profile photo (public endpoint only); null for guests/no photo. */
  avatarUrl?: string | null;
}

export function useReview() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [remainingCooldown, setRemainingCooldown] = useState(0);

  const getRemainingCooldownTime = useCallback(() => {
    const lastSubmission = localStorage.getItem(LAST_SUBMISSION_KEY);
    if (!lastSubmission) return 0;

    const lastSubmissionTime = new Date(lastSubmission).getTime();
    const now = new Date().getTime();
    const timeDiff = now - lastSubmissionTime;
    const remaining = REVIEW_COOLDOWN_MS - timeDiff;

    return remaining > 0 ? remaining : 0;
  }, []);

  useEffect(() => {
    // Initial check
    const initialRemaining = getRemainingCooldownTime();
    setRemainingCooldown(initialRemaining);

    const interval = setInterval(() => {
      const newRemaining = getRemainingCooldownTime();
      setRemainingCooldown(newRemaining);

      if (newRemaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [getRemainingCooldownTime, isSubmitting]);

  const submitReview = async (data: ReviewData) => {
    if (remainingCooldown > 0) {
      throw new Error(
        `Silakan tunggu ${formatCountdown(remainingCooldown)} untuk mengirim review lagi.`,
      );
    }

    setIsSubmitting(true);

    try {
      const response = await apiClient.request<{
        success: boolean;
        message: string;
        rewardEarned?: boolean;
      }>(API_ENDPOINTS.REVIEWS, {
        method: "POST",
        body: JSON.stringify(data),
      });

      const now = new Date().toISOString();
      localStorage.setItem(LAST_SUBMISSION_KEY, now);
      setRemainingCooldown(REVIEW_COOLDOWN_MS);

      return {
        success: true,
        message: response.message || "Terima kasih! Ulasan kamu sudah tersimpan 🙏",
        rewardEarned: response.rewardEarned,
      };
    } catch (error) {
      console.error("Error submitting review:", error);

      // Nothing was saved, so no cooldown: the user can try again right away
      const { status, message } = error as Partial<ApiError>;
      throw new Error(
        status && status < 500 && message
          ? message
          : "Ulasan gagal dikirim. Cek koneksi internet kamu, lalu coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCountdown = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const getReviews = useCallback(
    async (limit: number = 5, showOnLanding?: boolean) => {
      try {
        let url = `${API_ENDPOINTS.PUBLIC_REVIEWS}?limit=${limit}`;
        if (showOnLanding !== undefined) {
          url += `&showOnLanding=${showOnLanding}`;
        }

        const response = await apiClient.request<{
          success: boolean;
          data: { reviews: Review[] };
        }>(url, {
          method: "GET",
          skipAuth: true,
        });
        return response.data.reviews;
      } catch (error) {
        console.error("Error fetching reviews:", error);
        return [];
      }
    },
    [],
  );

  return {
    submitReview,
    getReviews,
    isSubmitting,
    remainingCooldown,
    formatCountdown,
    isInCooldown: remainingCooldown > 0,
  };
}
