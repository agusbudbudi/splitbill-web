"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/utils/haptics";

const RATING_LABELS = ["Kecewa", "Kurang", "Lumayan", "Suka", "Suka banget"];

interface StarRatingProps {
  /** Name of the radio group. */
  name: string;
  value: number;
  onChange: (rating: number) => void;
}

/** Five stars and the word for the chosen one. Put it in a fieldset with a legend. */
export function StarRating({ name, value, onChange }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const shownRating = hoverRating || value;

  return (
    <>
      <div className="flex" onMouseLeave={() => setHoverRating(0)}>
        {RATING_LABELS.map((label, i) => {
          const star = i + 1;
          return (
            <label
              key={star}
              onMouseEnter={() => setHoverRating(star)}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-95 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary motion-reduce:transition-none"
            >
              <input
                type="radio"
                name={name}
                value={star}
                checked={value === star}
                onChange={() => {
                  haptic();
                  onChange(star);
                }}
                aria-label={`${star} bintang, ${label}`}
                className="sr-only"
              />
              <Star
                aria-hidden
                className={cn(
                  "h-9 w-9 transition-colors",
                  shownRating >= star ? "fill-amber-400 text-amber-400" : "fill-slate-100 text-slate-300",
                )}
              />
            </label>
          );
        })}
      </div>
      <p aria-hidden className="mt-1 text-sm font-semibold text-foreground">
        {RATING_LABELS[shownRating - 1]}
      </p>
    </>
  );
}
