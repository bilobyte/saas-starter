"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field";
import { useCreateCategory, useCreateCategoryDefinition } from "@/modules/catalog/hooks";
import { CategoryKind, ManagedBy } from "@starter/types";
import { CATEGORY_KINDS } from "@/modules/catalog/constants";

interface CreateCategoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    managed_by: ManagedBy;
    location_id?: string;
}

export function CreateCategoryDialog({
    open,
    onOpenChange,
    managed_by,
    location_id,
}: CreateCategoryDialogProps) {
    const [name, setName] = useState("");
    const [kind, setKind] = useState<CategoryKind | "">("");

    const createCategory = useCreateCategory();
    const createCategoryDefinition = useCreateCategoryDefinition();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !kind) return;

        const onSuccess = () => {
            setName("");
            setKind("");
            onOpenChange(false);
        };

        if (!location_id) {
            createCategoryDefinition.mutate(
                {
                    name: name.trim(),
                    kind,
                    managed_by,
                },
                { onSuccess },
            );
            return;
        }

        createCategory.mutate(
            {
                location_id,
                name: name.trim(),
                kind,
                visibility: "visible",
            },
            { onSuccess }
        );
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setName("");
            setKind("");
        }
        onOpenChange(newOpen);
    };

    const isPending = createCategory.isPending || createCategoryDefinition.isPending;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <Dialog.Content>
                <Dialog.Header>
                    <Dialog.Title>Kategorie erstellen</Dialog.Title>
                    <Dialog.Description>
                        Neue Kategorie fur Ihre Produkte anlegen.
                    </Dialog.Description>
                </Dialog.Header>

                <form onSubmit={handleSubmit}>
                    <Dialog.Body>
                        <FieldGroup>
                            <Field>
                                <FieldLabel>Name</FieldLabel>
                                <Input
                                    placeholder="z.B. Burger, Salate, Softdrinks..."
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoFocus
                                    disabled={isPending}
                                />
                            </Field>
                            <Field>
                                <FieldLabel>Art</FieldLabel>
                                <div className="flex flex-wrap gap-2">
                                    {CATEGORY_KINDS.map((categoryKind) => (
                                        <Badge
                                            key={categoryKind.value}
                                            variant={kind === categoryKind.value ? "default" : "outline"}
                                            asChild
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setKind(categoryKind.value)}
                                                disabled={isPending}
                                                className="cursor-pointer gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <categoryKind.icon className="size-3" />
                                                {categoryKind.label}
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            </Field>
                        </FieldGroup>
                    </Dialog.Body>

                    <Dialog.Footer>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            disabled={isPending}
                        >
                            Abbrechen
                        </Button>
                        <Button
                            type="submit"
                            disabled={!name.trim() || !kind || isPending}
                        >
                            {isPending ? "Wird erstellt..." : "Erstellen"}
                        </Button>
                    </Dialog.Footer>
                </form>
            </Dialog.Content>
        </Dialog>
    );
}
