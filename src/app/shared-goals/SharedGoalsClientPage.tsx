"use client";

import React, { useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SharedGoalsLanding } from "@/components/goals/SharedGoalsLanding";
import { GoalDetailView } from "@/components/goals/GoalDetailView";
import { GoalFormBottomSheet } from "@/components/goals/GoalFormBottomSheet";
import { FLAT_BACKDROP, FlatSectionsProvider } from "@/components/ui/SectionCard";
import { cn } from "@/lib/utils";

export default function SharedGoalsClientPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [editGoalId, setEditGoalId] = useState<string | null>(null);
  // The detail replaces the list in place: open it at the top, and come back
  // to where the list was
  const listScrollY = useRef(0);

  const openGoal = (id: string) => {
    listScrollY.current = window.scrollY;
    setSelectedGoalId(id);
    window.scrollTo({ top: 0 });
  };

  const closeGoal = () => {
    setSelectedGoalId(null);
    requestAnimationFrame(() => window.scrollTo({ top: listScrollY.current }));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center relative">
      {selectedGoalId ? (
        <div className={cn("w-full max-w-[600px] min-h-screen flex flex-col relative", FLAT_BACKDROP)}>
          <GoalDetailView
            goalId={selectedGoalId}
            onClose={closeGoal}
            onEdit={(id) => {
              setEditGoalId(id);
              setIsFormOpen(true);
            }}
          />
        </div>
      ) : (
        // Flat full-bleed sections on mobile, the first one flush with the header
        // Backdrop on the column too, so the gray runs through the footer spacer
        <div className={cn("w-full max-w-[600px] min-h-screen flex flex-col relative", FLAT_BACKDROP)}>
          <Header title="Shared Goals" showBackButton />

          <div className={cn("relative w-full flex-1 flex flex-col", FLAT_BACKDROP)}>
            {/* px-4 on mobile is what the flat sections cancel to bleed edge to edge */}
            <main className="relative z-10 flex-1 px-3 pt-3 pb-8 max-sm:px-4 max-sm:pt-0">
              <FlatSectionsProvider>
                <SharedGoalsLanding onCreate={() => setIsFormOpen(true)} onOpen={openGoal} />
              </FlatSectionsProvider>
            </main>
          </div>

          <Footer />
        </div>
      )}

      <GoalFormBottomSheet
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditGoalId(null);
        }}
        editGoalId={editGoalId}
      />
    </div>
  );
}
