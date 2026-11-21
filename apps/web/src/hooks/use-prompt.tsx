"use client";

import { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PromptProps {
    title: string;
    description: string;
    variant?: "default" | "destructive";
    cancelText?: string;
    confirmText?: string;
}

function RenderPrompt({
    open,
    title,
    description,
    variant = "destructive",
    cancelText = "Abbrechen",
    confirmText = "Bestätigen",
    onConfirm,
    onCancel,
}: PromptProps & { open: boolean; onConfirm: () => void; onCancel: () => void }) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && open) {
                onCancel();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, onCancel]);

    return (
        <AlertDialog open={open}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>{description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onCancel}>
                        {cancelText}
                    </AlertDialogCancel>
                    <AlertDialogAction
                        variant={variant === "destructive" ? "destructive" : "default"}
                        onClick={onConfirm}
                    >
                        {confirmText}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export function usePrompt() {
    const currentPromptPromise = useRef<Promise<boolean> | null>(null);

    const prompt = async (props: PromptProps): Promise<boolean> => {
        if (currentPromptPromise.current) {
            return currentPromptPromise.current;
        }

        const promptPromise = new Promise<boolean>((resolve) => {
            let open = true;
            const container = document.createElement("div");
            const mountRoot = createRoot(container);

            const cleanup = () => {
                open = false;
                mountRoot.unmount();
                currentPromptPromise.current = null;
                document.body.style.pointerEvents = "auto";
            };

            const onCancel = () => {
                cleanup();
                resolve(false);
            };

            const onConfirm = () => {
                cleanup();
                resolve(true);
            };

            mountRoot.render(
                <RenderPrompt
                    open={open}
                    onConfirm={onConfirm}
                    onCancel={onCancel}
                    {...props}
                />
            );
        });

        currentPromptPromise.current = promptPromise;
        return promptPromise;
    };

    return prompt;
}
