"use client"

import { cn } from "@/lib/utils"
import * as Dialog from "@radix-ui/react-dialog"
import * as React from "react"
import { Button } from "./button"
import { X } from "lucide-react"
import { Kbd } from "./kbd"

interface DrawerRootProps extends React.ComponentPropsWithoutRef<typeof Dialog.Root> { }

/**
 * This component is based on the [Radix UI Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) primitives.
 */
const DrawerRoot = (
    props: DrawerRootProps
) => {
    return <Dialog.Root {...props} />
}
DrawerRoot.displayName = "Drawer"

interface DrawerTriggerProps extends React.ComponentPropsWithoutRef<typeof Dialog.Trigger> { }

/**
 * This component is used to create the trigger button that opens the drawer.
 * It accepts props from the [Radix UI Dialog Trigger](https://www.radix-ui.com/primitives/docs/components/dialog#trigger) component.
 */
const DrawerTrigger = React.forwardRef<
    React.ComponentRef<typeof Dialog.Trigger>,
    DrawerTriggerProps
>(({ className, ...props }: DrawerTriggerProps, ref) => {
    return (
        <Dialog.Trigger ref={ref} className={cn(className)} {...props} />
    )
})
DrawerTrigger.displayName = "Drawer.Trigger"

interface DrawerCloseProps extends React.ComponentPropsWithoutRef<typeof Dialog.Close> { }

/**
 * This component is used to create the close button for the drawer.
 * It accepts props from the [Radix UI Dialog Close](https://www.radix-ui.com/primitives/docs/components/dialog#close) component.
 */
const DrawerClose = React.forwardRef<
    React.ComponentRef<typeof Dialog.Close>,
    DrawerCloseProps
>(({ className, ...props }: DrawerCloseProps, ref) => {
    return (
        <Dialog.Close ref={ref} className={cn(className)} {...props} />
    )
})
DrawerClose.displayName = "Drawer.Close"

interface DrawerPortalProps extends Dialog.DialogPortalProps { }

/**
 * The `Drawer.Content` component uses this component to wrap the drawer content.
 * It accepts props from the [Radix UI Dialog Portal](https://www.radix-ui.com/primitives/docs/components/dialog#portal) component.
 */
const DrawerPortal = (props: DrawerPortalProps) => {
    return <Dialog.Portal {...props} />
}
DrawerPortal.displayName = "Drawer.Portal"

interface DrawerOverlayProps extends React.ComponentPropsWithoutRef<typeof Dialog.Overlay> { }

/**
 * This component is used to create the overlay for the drawer.
 * It accepts props from the [Radix UI Dialog Overlay](https://www.radix-ui.com/primitives/docs/components/dialog#overlay) component.
 */
const DrawerOverlay = React.forwardRef<
    React.ComponentRef<typeof Dialog.Overlay>,
    DrawerOverlayProps
>(({ className, ...props }: DrawerOverlayProps, ref) => {
    return (
        <Dialog.Overlay
            ref={ref}
            className={cn(
                "bg-black/60 fixed inset-0 z-50",
                "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
                className
            )}
            {...props}
        />
    )
})
DrawerOverlay.displayName = "Drawer.Overlay"

interface DrawerContentProps extends React.ComponentPropsWithoutRef<typeof Dialog.Content> {
    /**
     * Props for the overlay component.
     * It accepts props from the [Radix UI Dialog Overlay](https://www.radix-ui.com/primitives/docs/components/dialog#overlay) component.
    */
    overlayProps?: React.ComponentPropsWithoutRef<typeof DrawerOverlay>
    /**
     * Props for the portal component that wraps the drawer content.
     * It accepts props from the [Radix UI Dialog Portal](https://www.radix-ui.com/primitives/docs/components/dialog#portal) component.
     */
    portalProps?: React.ComponentPropsWithoutRef<typeof DrawerPortal>
}

/**
 * This component wraps the content of the drawer.
 * It accepts props from the [Radix UI Dialog Content](https://www.radix-ui.com/primitives/docs/components/dialog#content) component.
 */
const DrawerContent = React.forwardRef<
    React.ComponentRef<typeof Dialog.Content>,
    DrawerContentProps
>(({ className, overlayProps, portalProps, ...props }: DrawerContentProps, ref) => {
    return (
        <DrawerPortal {...portalProps}>
            <DrawerOverlay {...overlayProps} />
            <Dialog.Content
                ref={ref}
                className={cn(
                    "bg-background fixed inset-y-3 right-3 flex flex-1 flex-col rounded-lg border overflow-hidden outline-none w-[600px] max-w-[90vw] z-50",
                    "data-[state=open]:animate-in data-[state=closed]:animate-out",
                    "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
                    "data-[state=closed]:slide-out-to-right-1/2 data-[state=open]:slide-in-from-right-1/2",
                    "duration-200",
                    className
                )}
                {...props}
            />
        </DrawerPortal>
    )
})
DrawerContent.displayName = "Drawer.Content"

interface DrawerHeaderProps extends React.ComponentPropsWithoutRef<"div"> {
    removeCloseButton?: boolean
}

/**
 * This component is used to wrap the header content of the drawer.
 * This component is based on the `div` element and supports all of its props.
 */
const DrawerHeader = React.forwardRef<
    HTMLDivElement,
    DrawerHeaderProps
>(({ children, className, removeCloseButton, ...props }: DrawerHeaderProps, ref) => {
    return (
        <div
            ref={ref}
            className={cn("border-b flex items-center justify-between gap-x-4 px-6 py-4", className)}
            {...props}
        >
            <div className="flex-1">{children}</div>
            {!removeCloseButton && (
                <div className="flex items-center gap-x-2">
                    <Kbd>ESC</Kbd>
                    <Dialog.Close asChild>
                        <Button type="button" variant="ghost" size="icon">
                            <X className="h-4 w-4" />
                            <span className="sr-only">Close</span>
                        </Button>
                    </Dialog.Close>
                </div>
            )}
        </div>
    )
})
DrawerHeader.displayName = "Drawer.Header"

interface DrawerBodyProps extends React.ComponentPropsWithoutRef<"div"> { }

/**
 * This component is used to wrap the body content of the drawer.
 * This component is based on the `div` element and supports all of its props
 */
const DrawerBody = React.forwardRef<
    HTMLDivElement,
    DrawerBodyProps
>(({ className, ...props }: DrawerBodyProps, ref) => {
    return (
        <div ref={ref} className={cn("flex-1 px-6 py-4 overflow-auto", className)} {...props} />
    )
})
DrawerBody.displayName = "Drawer.Body"

interface DrawerFooterProps extends React.HTMLAttributes<HTMLDivElement> { }

/**
 * This component is used to wrap the footer content of the drawer.
 * This component is based on the `div` element and supports all of its props.
 */
const DrawerFooter = ({
    className,
    ...props
}: DrawerFooterProps) => {
    return (
        <div
            className={cn(
                "border-t flex items-center justify-end space-x-2 px-6 py-4",
                className
            )}
            {...props}
        />
    )
}
DrawerFooter.displayName = "Drawer.Footer"

/**
 * This component adds an accessible title to the drawer.
 * It accepts props from the [Radix UI Dialog Title](https://www.radix-ui.com/primitives/docs/components/dialog#title) component.
 */
const DrawerTitle = Dialog.Title
DrawerTitle.displayName = "Drawer.Title"

interface DrawerDescriptionProps extends React.ComponentPropsWithoutRef<typeof Dialog.Description> { }

/**
 * This component adds accessible description to the drawer.
 * It accepts props from the [Radix UI Dialog Description](https://www.radix-ui.com/primitives/docs/components/dialog#description) component.
 */
const DrawerDescription = React.forwardRef<
    React.ComponentRef<typeof Dialog.Description>,
    DrawerDescriptionProps
>(({ className, children, ...props }: DrawerDescriptionProps, ref) => (
    <Dialog.Description
        ref={ref}
        className={cn("text-sm text-muted-foreground", className)}
        {...props}
    >
        {children}
    </Dialog.Description>
))
DrawerDescription.displayName = "Drawer.Description"

const Drawer = Object.assign(DrawerRoot, {
    Body: DrawerBody,
    Close: DrawerClose,
    Content: DrawerContent,
    Description: DrawerDescription,
    Footer: DrawerFooter,
    Header: DrawerHeader,
    Title: DrawerTitle,
    Trigger: DrawerTrigger,
})

export { Drawer }