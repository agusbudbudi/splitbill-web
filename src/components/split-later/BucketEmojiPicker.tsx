"use client";

import { cn } from "@/lib/utils";
import { EMOJI_OPTIONS } from "./bucketOptions";

interface BucketEmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  /** id of the visible label */
  labelledBy: string;
}

export const BucketEmojiPicker = ({ value, onChange, labelledBy }: BucketEmojiPickerProps) => (
  <div role="group" aria-labelledby={labelledBy} className="grid grid-cols-6 gap-2">
    {EMOJI_OPTIONS.map((option) => (
      <button
        key={option}
        type="button"
        aria-pressed={value === option}
        aria-label={`Emoji ${option}`}
        onClick={() => onChange(option)}
        className={cn(
          "flex h-12 cursor-pointer items-center justify-center rounded-sm border text-xl transition-all active:scale-95",
          value === option ? "border-primary bg-primary/10" : "border-transparent bg-slate-50 hover:bg-slate-100",
        )}
      >
        {option}
      </button>
    ))}
  </div>
);
