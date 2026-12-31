"use client";

import React, { useCallback, useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SectionCard } from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Blog } from "@/lib/types/blog";
import { fetchBlogs } from "@/lib/api/blog";
import { BlogTipCard, BlogTipCardSkeleton } from "./BlogTipCard";
import { cn } from "@/lib/utils";

export const LatestBlogSlider = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    fetchBlogs({ limit: 6 })
      .then((res) => {
        if (res.success && res.data) {
          setBlogs(res.data);
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      observer.disconnect();
    };
  }, [isLoading, blogs.length, updateScrollState]);

  const scroll = (direction: "prev" | "next") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    el.scrollBy({
      left: direction === "prev" ? -amount : amount,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  if (!isLoading && blogs.length === 0) return null;

  const arrowClass =
    "absolute top-[60px] z-10 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-foreground shadow-[0_10px_30px_rgba(15,23,42,0.14)] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-primary lg:flex";

  return (
    <SectionCard className="overflow-hidden" aria-busy={isLoading}>
      <SectionHeader title="Tips patungan" href="/blog" />

      <div className="relative">
        <div
          ref={scrollRef}
          className="flex snap-x snap-mandatory scroll-pl-4 gap-3 overflow-x-auto overflow-y-hidden px-4 pb-4 pt-1 scrollbar-hide"
        >
          {isLoading
            ? [1, 2, 3].map((i) => (
              <div key={i} className="w-[200px] shrink-0 snap-start">
                <BlogTipCardSkeleton />
              </div>
            ))
            : blogs.map((blog) => (
              <div key={blog._id} className="w-[200px] shrink-0 snap-start">
                <BlogTipCard blog={blog} />
              </div>
            ))}
        </div>

        {/* Mouse users can't swipe; touch users don't need these */}
        {!isLoading && canScrollPrev && (
          <button
            type="button"
            onClick={() => scroll("prev")}
            className={cn(arrowClass, "left-2")}
            aria-label="Artikel sebelumnya"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {!isLoading && canScrollNext && (
          <button
            type="button"
            onClick={() => scroll("next")}
            className={cn(arrowClass, "right-2")}
            aria-label="Artikel berikutnya"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </SectionCard>
  );
};
