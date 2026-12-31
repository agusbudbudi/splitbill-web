import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Blog } from "@/lib/types/blog";

/** Small article card for a slider inside the app; the blog itself uses BlogCard. */
export const BlogTipCard = ({ blog }: { blog: Blog }) => (
  <Link
    href={`/blog/${blog.slug}`}
    className="block rounded-md transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
  >
    <span className="relative block aspect-video overflow-hidden rounded-md border border-slate-200/80 bg-slate-50">
      <Image
        src={blog.thumbnail || "/img/pwa-banner.png"}
        alt=""
        fill
        sizes="200px"
        className="object-cover"
      />
    </span>
    <span className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-foreground">{blog.title}</span>
    <span className="mt-1 block text-xs text-muted-foreground">{blog.readTime} menit baca</span>
  </Link>
);

export const BlogTipCardSkeleton = () => (
  <div className="animate-pulse motion-reduce:animate-none">
    <div className="aspect-video rounded-md bg-slate-100" />
    <div className="mt-3 h-3.5 w-full rounded-full bg-slate-100" />
    <div className="mt-2 h-3.5 w-2/3 rounded-full bg-slate-100" />
    <div className="mt-2.5 h-3 w-20 rounded-full bg-slate-100" />
  </div>
);
