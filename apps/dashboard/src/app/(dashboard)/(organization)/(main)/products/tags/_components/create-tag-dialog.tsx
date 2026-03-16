"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field";
import { useCreateTag } from "@/modules/catalog/hooks/mutations";

interface CreateTagDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateTagDialog({ open, onOpenChange }: CreateTagDialogProps) {
    const [name, setName] = useState("");
    const createTag = useCreateTag();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        createTag.mutate(
            { name: name.trim() },
            {
                onSuccess: () => {
                    setName("");
                    onOpenChange(false);
                },
            }
        );
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setName("");
        }
        onOpenChange(newOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <Dialog.Content>
                <Dialog.Header>
                    <Dialog.Title>Tag erstellen</Dialog.Title>
                    <Dialog.Description>
                        Neuen Tag für Ihre Produkte anlegen.
                    </Dialog.Description>
                </Dialog.Header>

                <form onSubmit={handleSubmit}>
                    <Dialog.Body>
                        <FieldGroup>
                            <Field>
                                <FieldLabel>Name</FieldLabel>
                                <Input
                                    placeholder="z.B. Beliebt, Vegan, Scharf..."
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoFocus
                                    disabled={createTag.isPending}
                                />
                            </Field>
                        </FieldGroup>
                    </Dialog.Body>

                    <Dialog.Footer>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            disabled={createTag.isPending}
                        >
                            Abbrechen
                        </Button>
                        <Button
                            type="submit"
                            disabled={!name.trim() || createTag.isPending}
                        >
                            {createTag.isPending ? "Wird erstellt..." : "Erstellen"}
                        </Button>
                    </Dialog.Footer>
                </form>
            </Dialog.Content>
        </Dialog>
    );
}
