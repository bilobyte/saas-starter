"use client";

import { useCallback, useState } from "react";
import { Loader2, X, Check } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";

import { useCreateProduct } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import { Kbd } from "@/components/ui/kbd";
import { AdminProduct, ProductCreateInput } from "@starter/types";
import { GeneralTab } from "./general-tab";
import { VariantTab } from "./variant-tab";
import { ExtrasTab } from "./extras-tab";
import { ExtrasSelectorDrawer } from "./extras-selector-drawer";

const createProductSchema = z.object({
    title: z.string().min(1, "Titel ist erforderlich"),
    description: z.string().optional().nullable(),
    category_id: z.string().min(1, "Kategorie ist erforderlich"),
    image_url: z.string().optional().nullable(),
    tag_ids: z.array(z.string()).default([]),
    modifier_definition_ids: z.array(z.string()).default([]),
    variant: z.object({
        title: z.string().min(1, "Variantenname ist erforderlich"),
        price: z.string(),
    }),
}).superRefine((data, ctx) => {
    const price = parseFloat((data.variant.price || "").replace(",", "."));
    if (isNaN(price) || price < 0) {
        ctx.addIssue({
            code: "custom",
            message: "Preis ist erforderlich",
            path: ["variant", "price"],
        });
    }
});

export type CreateProductFormData = z.infer<typeof createProductSchema>;

type TabId = "allgemein" | "variante" | "extras";

const TABS: { id: TabId; label: string }[] = [
    { id: "allgemein", label: "Allgemein" },
    { id: "variante", label: "Variante" },
    { id: "extras", label: "Extras" },
];

interface CreateProductDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaultCategoryId?: string;
    locationId: string;
}

export default function CreateProductDialog({
    open,
    onOpenChange,
    defaultCategoryId,
    locationId,
}: CreateProductDialogProps) {
    const [currentTab, setCurrentTab] = useState<TabId>("allgemein");
    const [isSourceDrawerOpen, setIsSourceDrawerOpen] = useState(false);
    const [isExtrasDrawerOpen, setIsExtrasDrawerOpen] = useState(false);

    const createProduct = useCreateProduct();
    const prompt = usePrompt();

    const form = useForm<CreateProductFormData>({
        resolver: zodResolver(createProductSchema) as never,
        defaultValues: {
            title: "",
            description: null,
            category_id: defaultCategoryId || "",
            image_url: null,
            tag_ids: [],
            modifier_definition_ids: [],
            variant: {
                title: "",
                price: "",
            },
        },
    });

    const currentTabIndex = TABS.findIndex((tab) => tab.id === currentTab);
    const isLastTab = currentTabIndex === TABS.length - 1;
    const isSubmitting = createProduct.isPending;

    const validateGeneral = useCallback(async (): Promise<boolean> => {
        return form.trigger(["title", "category_id"]);
    }, [form]);

    const validateVariant = useCallback(async (): Promise<boolean> => {
        return form.trigger(["variant"]);
    }, [form]);

    const validateUpTo = async (targetIndex: number): Promise<boolean> => {
        for (let i = 0; i < targetIndex; i++) {
            const tabId = TABS[i].id;
            let isValid: boolean;
            if (tabId === "allgemein") isValid = await validateGeneral();
            else if (tabId === "variante") isValid = await validateVariant();
            else isValid = true;

            if (!isValid) {
                setCurrentTab(tabId);
                return false;
            }
        }
        return true;
    };

    const handleTabClick = async (targetTab: TabId) => {
        const targetIndex = TABS.findIndex((t) => t.id === targetTab);
        if (targetIndex <= currentTabIndex) {
            setCurrentTab(targetTab);
            return;
        }
        const isValid = await validateUpTo(targetIndex);
        if (isValid) setCurrentTab(targetTab);
    };

    const handleNext = async () => {
        const nextIndex = currentTabIndex + 1;
        const isValid = await validateUpTo(nextIndex);
        if (isValid) setCurrentTab(TABS[nextIndex].id);
    };

    const handleSubmit = async (status: "draft" | "published") => {
        const isValid = await form.trigger();
        if (!isValid) return;

        if (!locationId) {
            console.error("Missing locationId for local product creation");
            return;
        }

        const values = form.getValues();
        const variantAmount = eurosInputToCents(values.variant.price);

        const productInput: ProductCreateInput = {
            title: values.title,
            description: values.description || null,
            image_url: values.image_url || null,
            category_id: values.category_id,
            location_id: locationId,
            managed_by: "location",
            status,
            variant: {
                product_id: "",
                title: values.variant.title,
                managed_by: "location",
                is_default: true,
                is_active: true,
                base_price: {
                    amount: variantAmount!,
                    managed_by: "location",
                    location_id: locationId,
                },
            },
            extra_ids: values.modifier_definition_ids,
            tag_ids: values.tag_ids,
        };

        try {
            await createProduct.mutateAsync(productInput);
            forceClose();
        } catch (error) {
            console.error("Failed to create product:", error);
        }
    };

    const forceClose = () => {
        form.reset({
            title: "",
            description: null,
            category_id: defaultCategoryId || "",
            image_url: null,
            tag_ids: [],
            modifier_definition_ids: [],
            variant: { title: "", price: "" },
        });
        setCurrentTab("allgemein");
        setIsSourceDrawerOpen(false);
        setIsExtrasDrawerOpen(false);
        onOpenChange(false);
    };

    const handleClose = async () => {
        if (form.formState.isDirty) {
            const confirmed = await prompt({
                title: "Änderungen verwerfen?",
                description: "Du hast ungespeicherte Änderungen. Wenn du jetzt schließt, gehen diese verloren.",
                confirmText: "Verwerfen",
                cancelText: "Weiter bearbeiten",
                variant: "destructive",
            });
            if (!confirmed) return;
        }
        forceClose();
    };

    const handleOpenChange = async (newOpen: boolean) => {
        if (!newOpen) {
            await handleClose();
            return;
        }

        if (defaultCategoryId) {
            form.setValue("category_id", defaultCategoryId);
        }
        onOpenChange(true);
    };

    const handleSourceSelect = (product: AdminProduct) => {
        const variants = product.variants ?? [];
        const defaultVariant = variants.find((v) => v.is_default) ?? variants[0];

        form.setValue("title", product.title, { shouldDirty: true, shouldValidate: true });
        form.setValue("description", product.description ?? null, { shouldDirty: true });
        form.setValue("category_id", product.category_id, { shouldDirty: true, shouldValidate: true });
        form.setValue("image_url", product.image_url ?? null, { shouldDirty: true });
        form.setValue(
            "modifier_definition_ids",
            (product.modifiers ?? []).map((m) => m.modifier_definition_id),
            { shouldDirty: true },
        );
        form.setValue(
            "variant.title",
            defaultVariant?.title ?? product.title,
            { shouldDirty: true, shouldValidate: true },
        );
        form.setValue(
            "variant.price",
            typeof defaultVariant?.base_price?.amount === "number"
                ? centsToEurosString(defaultVariant.base_price.amount)
                : "",
            { shouldDirty: true, shouldValidate: true },
        );

        setIsSourceDrawerOpen(false);
    };

    return (
        <>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <Dialog.Content variant="full">
                    <Dialog.Title className="sr-only">
                        Produkt erstellen
                    </Dialog.Title>

                    <div className="flex shrink-0 items-center border-b px-2">
                        <div className="mr-2 flex items-center gap-1 border-r pr-4">
                            <Button variant="ghost" size="icon" className="size-8" onClick={handleClose}>
                                <X className="size-4" />
                            </Button>
                            <Kbd>ESC</Kbd>
                        </div>

                        <div className="flex items-center">
                            {TABS.map((tab, index) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => handleTabClick(tab.id)}
                                    className={cn(
                                        "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors -mb-px",
                                        currentTab === tab.id
                                            ? "border-primary text-foreground"
                                            : "border-transparent text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    <span className={cn(
                                        "inline-flex size-5 items-center justify-center rounded-full text-xs",
                                        currentTab === tab.id
                                            ? "bg-primary text-primary-foreground"
                                            : index < currentTabIndex
                                                ? "bg-primary/20 text-primary"
                                                : "bg-muted text-muted-foreground",
                                    )}>
                                        {index < currentTabIndex ? <Check className="size-3" /> : index + 1}
                                    </span>
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <Dialog.Body>
                        <Form {...form}>
                            <form className="mx-auto max-w-2xl space-y-8">
                                {currentTab === "allgemein" && <GeneralTab form={form} />}
                                {currentTab === "variante" && <VariantTab form={form} />}
                                {currentTab === "extras" && (
                                    <ExtrasTab
                                        form={form}
                                        filter={{ location_id: locationId, managed_by: "location" }}
                                        onOpenExtrasDrawer={() => setIsExtrasDrawerOpen(true)}
                                    />
                                )}
                            </form>
                        </Form>
                    </Dialog.Body>

                    <Dialog.Footer className="sm:justify-between">
                        <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
                            Abbrechen
                        </Button>
                        <div className="flex items-center gap-2">
                            {currentTabIndex > 0 && (
                                <Button
                                    type="button"
                                    onClick={() => handleSubmit("draft")}
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : "Als Entwurf speichern"}
                                </Button>
                            )}
                            {!isLastTab ? (
                                <Button type="button" onClick={handleNext} disabled={isSubmitting}>
                                    Weiter
                                </Button>
                            ) : (
                                <Button type="button" onClick={() => handleSubmit("published")} disabled={isSubmitting}>
                                    {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : "Veröffentlichen"}
                                </Button>
                            )}
                        </div>
                    </Dialog.Footer>
                </Dialog.Content>
            </Dialog>

            <ExtrasSelectorDrawer
                open={isExtrasDrawerOpen}
                onOpenChange={setIsExtrasDrawerOpen}
                selectedIds={form.watch("modifier_definition_ids")}
                filter={{ location_id: locationId, managed_by: "location" }}
                onApply={(selectedIds) => {
                    form.setValue("modifier_definition_ids", selectedIds, {
                        shouldDirty: true,
                        shouldValidate: true,
                    });
                }}
            />
        </>
    );
}
