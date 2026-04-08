"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ComponentPropsWithoutRef, ComponentRef } from "react";
import { forwardRef } from "react";

export const Modal = Dialog.Root;
export const ModalTrigger = Dialog.Trigger;
export const ModalClose = Dialog.Close;
export const ModalPortal = Dialog.Portal;

export const ModalOverlay = forwardRef<
  ComponentRef<typeof Dialog.Overlay>,
  ComponentPropsWithoutRef<typeof Dialog.Overlay>
>(function ModalOverlay({ className, ...props }, ref) {
  return (
    <Dialog.Overlay
      ref={ref}
      className={[
        "fixed inset-0 z-50 bg-black/50",
        className ?? "",
      ].join(" ")}
      {...props}
    />
  );
});

export const ModalContent = forwardRef<
  ComponentRef<typeof Dialog.Content>,
  ComponentPropsWithoutRef<typeof Dialog.Content>
>(function ModalContent({ className, children, ...props }, ref) {
  return (
    <Dialog.Portal>
      <ModalOverlay />
      {/* flex로 뷰포트 정중앙 정렬(translate-only보다 충돌·레이아웃 이슈가 적음) */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <Dialog.Content
          ref={ref}
          className={[
            "pointer-events-auto w-full max-w-lg rounded-lg border border-zinc-200 bg-white p-6 shadow-lg outline-none dark:border-zinc-800 dark:bg-zinc-950",
            className ?? "",
          ].join(" ")}
          {...props}
        >
          {children}
        </Dialog.Content>
      </div>
    </Dialog.Portal>
  );
});

export const ModalTitle = forwardRef<
  ComponentRef<typeof Dialog.Title>,
  ComponentPropsWithoutRef<typeof Dialog.Title>
>(function ModalTitle({ className, ...props }, ref) {
  return (
    <Dialog.Title
      ref={ref}
      className={[
        "text-lg font-semibold leading-none tracking-tight text-zinc-900 dark:text-zinc-50",
        className ?? "",
      ].join(" ")}
      {...props}
    />
  );
});

export const ModalDescription = forwardRef<
  ComponentRef<typeof Dialog.Description>,
  ComponentPropsWithoutRef<typeof Dialog.Description>
>(function ModalDescription({ className, ...props }, ref) {
  return (
    <Dialog.Description
      ref={ref}
      className={[
        "text-sm text-zinc-500 dark:text-zinc-400",
        className ?? "",
      ].join(" ")}
      {...props}
    />
  );
});
export type ModalProps = ComponentPropsWithoutRef<typeof Dialog.Root>;

