"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { Button } from "./button"

import { cn } from "@/lib/utils"
import { Kbd } from "./kbd"

const DialogRoot = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const DialogPortal = DialogPrimitive.Portal

const DialogClose = DialogPrimitive.Close

const DialogOverlay = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Overlay>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Overlay
        ref={ref}
        className={cn(
            "fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            className
        )}
        {...props}
    />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
    variant?: "default" | "full";
}

const DialogContent = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Content>,
    DialogContentProps
>(({ className, children, variant = "default", ...props }, ref) => (
    <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
            ref={ref}
            className={cn(
                "fixed z-50 border bg-background shadow-lg sm:rounded-lg",
                "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
                "flex flex-col overflow-hidden",
                variant === "default" && [
                    "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg duration-200",
                    "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
                ],
                variant === "full" && [
                    "inset-4 sm:rounded-xl",
                    "data-[state=closed]:zoom-out-98 data-[state=open]:zoom-in-98",
                ],
                className
            )}
            {...props}
        >
            {children}
        </DialogPrimitive.Content>
    </DialogPortal>
))
DialogContent.displayName = DialogPrimitive.Content.displayName

interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    removeCloseButton?: boolean
}
const DialogHeader = React.forwardRef<
    HTMLDivElement,
    DialogHeaderProps
>(({ children, className, removeCloseButton, ...props }, ref) => (
    <div
        ref={ref}
        className={cn(
            "flex items-center justify-between gap-x-4 border-b px-4 py-3 sm:px-6 sm:py-4 shrink-0",
            className
        )}
        {...props}
    >
        <div className="flex flex-col flex-1 min-w-0">
            {children}
        </div>
        {!removeCloseButton && (
            <DialogClose asChild>
                <div className="flex items-center gap-x-2">
                    <Kbd>ESC</Kbd>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-muted-foreground hover:text-foreground"
                    >
                        <X className="size-4" />
                        <span className="sr-only">Close</span>
                    </Button>
                </div>
            </DialogClose>
        )}
    </div>
))
DialogHeader.displayName = "DialogHeader"

const DialogBody = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn(
            "flex-1 min-h-0 overflow-auto p-4 sm:p-6",
            className
        )}
        {...props}
    />
));
DialogBody.displayName = "DialogBody";

const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div
        className={cn(
            "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end border-t px-4 py-3 sm:px-6 sm:py-4 shrink-0",
            className
        )}
        {...props}
    />
)
DialogFooter.displayName = "DialogFooter"

const DialogTitle = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Title>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Title
        ref={ref}
        className={cn(
            "text-lg font-semibold leading-none tracking-tight",
            className
        )}
        {...props}
    />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Description>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Description
        ref={ref}
        className={cn(
            "text-sm text-muted-foreground",
            className
        )}
        {...props}
    />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName

const Dialog = Object.assign(DialogRoot, {
    Trigger: DialogTrigger,
    Portal: DialogPortal,
    Close: DialogClose,
    Overlay: DialogOverlay,
    Content: DialogContent,
    Header: DialogHeader,
    Body: DialogBody,
    Footer: DialogFooter,
    Title: DialogTitle,
    Description: DialogDescription,
});

export { Dialog }; 