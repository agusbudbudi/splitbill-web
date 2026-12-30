"use client";

import React from "react";
import Image from "next/image";
import { SectionCard } from "@/components/ui/SectionCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

const STEPS = [
  {
    title: "Tambah teman",
    description: "Masukin siapa aja yang ikut patungan",
    image: "/img/step-add-friend.jpg",
  },
  {
    title: "Foto struk",
    description: "AI yang baca item dan harganya",
    image: "/img/step-scan.jpg",
  },
  {
    title: "Bagikan ke grup",
    description: "Kirim hasilnya lewat WhatsApp",
    image: "/img/step-share.jpg",
  },
];

/** How a split bill works, for users who haven't made one. */
export const VisualFlowPreview = () => (
  <SectionCard className="overflow-hidden">
    <SectionHeader title="Cara pakai split bill" />
    <ol className="flex snap-x snap-mandatory scroll-pl-4 gap-3 overflow-x-auto px-4 pb-4 pt-1 scrollbar-hide sm:grid sm:grid-cols-3">
      {STEPS.map((step, index) => (
        <li key={step.title} className="w-[156px] shrink-0 snap-start space-y-2 sm:w-auto">
          <div className="relative aspect-square overflow-hidden rounded-md border border-slate-200/80 bg-slate-50">
            <Image src={step.image} alt="" fill sizes="(max-width: 640px) 156px, 180px" className="object-cover" />
            <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-foreground">
              {index + 1}
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">{step.title}</p>
            <p className="text-xs text-muted-foreground">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  </SectionCard>
);
