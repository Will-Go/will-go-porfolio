"use client";

import * as React from "react";
import { cn } from "@/utils/cn";
import {
  Dialog as DialogPrimitive,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CustomDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  children: React.ReactNode;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  showCloseButton?: boolean;
  showFooterCloseButton?: boolean;
  footer?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  hideDialog?: boolean;
  size?:
    | "sm"
    | "default"
    | "lg"
    | "xl"
    | "2xl"
    | "3xl"
    | "4xl"
    | "5xl"
    | "6xl"
    | "full";
}

function Dialog({
  isOpen,
  setIsOpen,
  children,
  trigger,
  title,
  description,
  showCloseButton = true,
  showFooterCloseButton = false,
  footer,
  className,
  contentClassName,
  hideDialog = false,
  size,
}: CustomDialogProps) {
  const returnFocusRef = React.useRef<HTMLElement | null>(null);

  return (
    <DialogPrimitive open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      {!hideDialog && (
        <DialogContent
          showCloseButton={showCloseButton}
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            returnFocusRef.current =
              active instanceof HTMLElement ? active : null;
          }}
          onCloseAutoFocus={(event) => {
            // Radix only restores focus to a DialogTrigger.
            const target = returnFocusRef.current;
            if (trigger || !target?.isConnected) return;
            event.preventDefault();
            target.focus({ preventScroll: true });
          }}
          className={contentClassName}
          size={size}
        >
          <DialogHeader
            className={cn(showCloseButton && "px-6 sm:pr-8 sm:pl-0", className)}
          >
            {title && <DialogTitle>{title}</DialogTitle>}
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
          <div className="flex-1 overflow-y-auto overscroll-contain min-h-0 px-1 -mx-1 py-1 -my-1">
            {children}
          </div>
          {(footer || showFooterCloseButton) && (
            <DialogFooter showCloseButton={showFooterCloseButton}>
              {footer}
            </DialogFooter>
          )}
        </DialogContent>
      )}
    </DialogPrimitive>
  );
}

export default Dialog;
