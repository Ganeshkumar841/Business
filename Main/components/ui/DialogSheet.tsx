"use client";
import * as Dialog from "@radix-ui/react-dialog";
import React from "react";

export function DialogSheet({
  open,
  onOpenChange,
  title,
  children
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-light-on-surface/45 transition-opacity duration-enter" />
        <Dialog.Content
          className="fixed inset-x-0 bottom-0 top-12 z-50 flex flex-col bg-light-surface-container-lowest border-t border-light-outline-variant shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:top-0 sm:w-[420px] sm:border-l sm:border-t-0 focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant px-gutter-lg py-gutter-md bg-light-surface">
            <Dialog.Title className="font-display text-title-lg text-light-on-surface">{title}</Dialog.Title>
            <Dialog.Close
              aria-label="Close bag"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded border border-light-outline-variant text-sm hover:bg-light-surface-container"
            >
              ✕
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
