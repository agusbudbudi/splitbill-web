"use client";

import { Button } from "@/components/ui/Button";
import { ModalFrame } from "@/components/ui/ModalFrame";

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
}

/** An explanation with nothing to decide. */
export function InfoModal({ isOpen, onClose, title, description }: InfoModalProps) {
  return (
    <ModalFrame
      isOpen={isOpen}
      onDismiss={onClose}
      role="dialog"
      title={title}
      description={<p className="whitespace-pre-wrap text-left">{description}</p>}
    >
      <Button type="button" onClick={onClose} autoFocus className="h-12 w-full font-bold">
        Oke
      </Button>
    </ModalFrame>
  );
}
