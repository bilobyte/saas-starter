"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Package, X, Check } from "lucide-react";
import { z } from "zod";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CardSwitch } from "@/components/ui/card-switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Kbd } from "@/components/ui/kbd";

import { useCreateBundle, useUpdateBundle } from "@/modules/catalog/hooks/mutations";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";
import { InputCurrency } from "@/components/ui/input-currency";
import { AdminBundle, AdminBundleCreateInput, AdminBundleUpdateInput, Scope } from "@starter/types";
import { ProductPickerDrawer, SelectedProduct } from "./product-picker-drawer";
import { cn } from "@/lib/utils";

// =============================================================================
// SCHEMA
// =============================================================================

const bundleItemSchema = z.object({
    product_id: z.string().min(1, "Produkt ist erforderlich"),
    product_title: z.string().default(""),
    override_name: z.boolean().default(false),
    custom_name: z.string().default(""),
    price_adjustment: z.string().default("0"),
    is_default: z.boolean().default(false),
    min_quantity: z.number().min(0).default(1),
    max_quantity: z.number().min(1).default(1),
});

const bundleSchema = z.object({
    name: z.string().min(1, "Name ist erforderlich"),
    description: z.string().optional(),
    is_active: z.boolean().default(true),

    // Products
    items: z.array(bundleItemSchema).default([]),

    // Price
    price_mode: z.enum(["FIXED", "COMPUTED"]).default("COMPUTED"),
    price_amount: z.string().default("0"),
});

type BundleFormData = z.infer<typeof bundleSchema>;

// =============================================================================
// TAB DEFINITIONS
// =============================================================================

type TabId = "allgemein" | "produkte" | "preis";

const TABS: { id: TabId; label: string }[] = [
    { id: "allgemein", label: "Allgemein" },
    { id: "produkte", label: "Produkte" },
    { id: "preis", label: "Preis" },
];

// =============================================================================
// PRODUCT ITEM CARD
// =============================================================================

function ProductItemCard({
    index,
    form,
    onRemove,
}: {
    index: number;
    form: ReturnType<typeof useForm<BundleFormData>>;
    onRemove: () => void;
}) {
    const overrideName = form.watch(`items.${index}.override_name`);
    const productTitle = form.getValues(`items.${index}.product_title`);

    return (
        <div className="border rounded-lg bg-background p-4 space-y-4">
            {/* Header row */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{productTitle}</p>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground hover:text-destructive shrink-0"
                    onClick={onRemove}
                >
                    <Trash2 className="size-3.5" />
                </Button>
            </div>

            {/* Name override */}
            <div className="space-y-2">
                <FormField
                    control={form.control}
                    name={`items.${index}.override_name`}
                    render={({ field }) => (
                        <FormItem className="flex items-center gap-2 space-y-0">
                            <FormControl>
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <FormLabel className="text-xs text-muted-foreground font-normal cursor-pointer">
                                Anzeigename überschreiben
                            </FormLabel>
                        </FormItem>
                    )}
                />

                {overrideName && (
                    <FormField
                        control={form.control}
                        name={`items.${index}.custom_name`}
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <Input
                                        placeholder={productTitle}
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}
            </div>

            {/* Quantity + Price adjustment */}
            <div className="grid grid-cols-3 gap-3">
                <FormField
                    control={form.control}
                    name={`items.${index}.min_quantity`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-xs">Min. Menge</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    min={0}
                                    {...field}
                                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name={`items.${index}.max_quantity`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-xs">Max. Menge</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    min={1}
                                    {...field}
                                    onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name={`items.${index}.price_adjustment`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="text-xs">Aufpreis</FormLabel>
                            <FormControl>
                                <InputCurrency placeholder="±0,00" {...field} />
                            </FormControl>
                        </FormItem>
                    )}
                />
            </div>
        </div>
    );
}

// =============================================================================
// MAIN DIALOG
// =============================================================================

interface BundleDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    bundle?: AdminBundle;
    defaultScope?: Scope;
    locationId?: string;
}

export function BundleDialog({ open, onOpenChange, bundle, defaultScope = "org", locationId }: BundleDialogProps) {
    const isEdit = !!bundle;

    const createMutation = useCreateBundle();
    const updateMutation = useUpdateBundle();

    const [currentTab, setCurrentTab] = useState<TabId>("allgemein");
    const [pickerOpen, setPickerOpen] = useState(false);

    const form = useForm<BundleFormData>({
        resolver: zodResolver(bundleSchema) as any,
        defaultValues: {
            name: "",
            description: "",
            is_active: true,
            items: [],
            price_mode: "COMPUTED",
            price_amount: "0",
        },
    });

    const { fields: itemFields, append: appendItem, remove: removeItem } = useFieldArray({
        control: form.control,
        name: "items",
    });

    const currentTabIndex = TABS.findIndex((t) => t.id === currentTab);
    const isLastTab = currentTabIndex === TABS.length - 1;

    // Reset form when dialog opens or bundle changes
    useEffect(() => {
        if (open) {
            setCurrentTab("allgemein");
            if (isEdit && bundle) {
                // Flatten components → items for the flat model
                const items = (bundle.components || []).flatMap((comp) =>
                    (comp.items || []).map((item) => ({
                        product_id: item.product_id,
                        product_title: item.product?.title ?? "",
                        override_name: comp.name !== (item.product?.title ?? ""),
                        custom_name: comp.name !== (item.product?.title ?? "") ? comp.name : "",
                        price_adjustment: centsToEurosString(item.price_adjustment),
                        is_default: item.is_default,
                        min_quantity: comp.min_quantity,
                        max_quantity: comp.max_quantity,
                    }))
                );
                form.reset({
                    name: bundle.name,
                    description: bundle.description ?? "",
                    is_active: bundle.is_active,
                    items,
                    price_mode: bundle.price_mode,
                    price_amount: centsToEurosString(bundle.price_amount ?? 0),
                });
            } else {
                form.reset({
                    name: "",
                    description: "",
                    is_active: true,
                    items: [],
                    price_mode: "COMPUTED",
                    price_amount: "0",
                });
            }
        }
    }, [open, isEdit, bundle, form]);

    // Tab validation
    const validateAllgemein = useCallback(async (): Promise<boolean> => {
        return form.trigger(["name"]);
    }, [form]);

    const handleTabClick = async (tabId: TabId) => {
        const targetIndex = TABS.findIndex((t) => t.id === tabId);
        if (targetIndex > currentTabIndex) {
            // Validate current tabs before moving forward
            if (currentTab === "allgemein") {
                if (!(await validateAllgemein())) return;
            }
        }
        setCurrentTab(tabId);
    };

    const handleNext = async () => {
        if (currentTab === "allgemein") {
            if (!(await validateAllgemein())) return;
            setCurrentTab("produkte");
        } else if (currentTab === "produkte") {
            setCurrentTab("preis");
        } else if (isLastTab) {
            await handleSubmit();
        }
    };

    // Product picker
    const existingProductIds = itemFields.map((f) => (f as any).product_id).filter(Boolean);

    const handleProductsSelected = (products: SelectedProduct[]) => {
        for (const product of products) {
            appendItem({
                product_id: product.id,
                product_title: product.title,
                override_name: false,
                custom_name: "",
                price_adjustment: "0",
                is_default: false,
                min_quantity: 1,
                max_quantity: 1,
            });
        }
    };

    const handleSubmit = async () => {
        const isValid = await form.trigger();
        if (!isValid) return;

        const values = form.getValues();

        // Map flat items → components (one component per item for this model)
        const componentsData = values.items.map((item, index) => ({
            name: item.override_name && item.custom_name ? item.custom_name : item.product_title,
            min_quantity: item.min_quantity,
            max_quantity: item.max_quantity,
            position: String(index),
            items: [{
                product_id: item.product_id,
                price_adjustment: eurosInputToCents(item.price_adjustment) || 0,
                is_default: item.is_default,
            }],
        }));

        if (isEdit && bundle) {
            const input: AdminBundleUpdateInput = {
                name: values.name,
                description: values.description || null,
                price_mode: values.price_mode,
                price_amount: values.price_mode === "FIXED" ? (eurosInputToCents(values.price_amount) || 0) : undefined,
                is_active: values.is_active,
                components: componentsData,
            };

            updateMutation.mutate({ id: bundle.id, input }, {
                onSuccess: () => handleClose(),
            });
        } else {
            const input: AdminBundleCreateInput = {
                name: values.name,
                scope: defaultScope,
                description: values.description || null,
                price_mode: values.price_mode,
                price_amount: values.price_mode === "FIXED" ? (eurosInputToCents(values.price_amount) || 0) : undefined,
                is_active: values.is_active,
                components: componentsData,
                ...(defaultScope === "local" && locationId ? { location_id: locationId } : {}),
            };

            createMutation.mutate(input, {
                onSuccess: () => handleClose(),
            });
        }
    };

    const handleClose = () => {
        form.reset();
        setCurrentTab("allgemein");
        onOpenChange(false);
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            handleClose();
        } else {
            onOpenChange(true);
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <Dialog.Content variant="full">
                    <Dialog.Title className="sr-only">
                        {isEdit ? "Menü bearbeiten" : "Neues Menü erstellen"}
                    </Dialog.Title>

                    {/* Custom Header with Tabs */}
                    <div className="flex items-center border-b px-2 shrink-0">
                        {/* Close button with esc */}
                        <div className="flex items-center gap-1 pr-4 border-r mr-2">
                            <Dialog.Close asChild>
                                <Button variant="ghost" size="icon" className="size-8">
                                    <X className="size-4" />
                                </Button>
                            </Dialog.Close>
                            <Kbd>ESC</Kbd>
                        </div>

                        {/* Tabs */}
                        <div className="flex items-center">
                            {TABS.map((tab, index) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => handleTabClick(tab.id)}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px",
                                        currentTab === tab.id
                                            ? "border-primary text-foreground"
                                            : "border-transparent text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <span className={cn(
                                        "inline-flex items-center justify-center size-5 rounded-full text-xs",
                                        currentTab === tab.id
                                            ? "bg-primary text-primary-foreground"
                                            : index < currentTabIndex
                                                ? "bg-primary/20 text-primary"
                                                : "bg-muted text-muted-foreground"
                                    )}>
                                        {index < currentTabIndex ? (
                                            <Check className="size-3" />
                                        ) : (
                                            index + 1
                                        )}
                                    </span>
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <Dialog.Body>
                        <Form {...form}>
                            <form className="max-w-2xl mx-auto space-y-8">
                                {/* ============================== */}
                                {/* TAB 1: ALLGEMEIN               */}
                                {/* ============================== */}
                                {currentTab === "allgemein" && (
                                    <section className="space-y-6">
                                        <FormField
                                            control={form.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Name</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="z.B. Lunch Menü, Family Pack"
                                                            {...field}
                                                            autoFocus={!isEdit}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="description"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Beschreibung</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            placeholder="Optionale Beschreibung..."
                                                            className="resize-none"
                                                            rows={3}
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="is_active"
                                            render={({ field }) => (
                                                <CardSwitch
                                                    title="Aktiv"
                                                    description="Menü ist für Kunden sichtbar und bestellbar"
                                                    checked={!!field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            )}
                                        />
                                    </section>
                                )}

                                {/* ============================== */}
                                {/* TAB 2: PRODUKTE                */}
                                {/* ============================== */}
                                {currentTab === "produkte" && (
                                    <section className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-semibold">Produkte</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    Wähle die Produkte aus, die zum Menü gehören.
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPickerOpen(true)}
                                            >
                                                <Plus className="size-4 mr-1" />
                                                Produkt hinzufügen
                                            </Button>
                                        </div>

                                        {itemFields.length === 0 ? (
                                            <button
                                                type="button"
                                                onClick={() => setPickerOpen(true)}
                                                className="w-full text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg hover:border-primary/40 hover:bg-muted/30 transition-colors cursor-pointer"
                                            >
                                                <Package className="size-8 mx-auto mb-2 opacity-30" />
                                                <p className="text-sm">
                                                    Klicke hier um Produkte hinzuzufügen
                                                </p>
                                            </button>
                                        ) : (
                                            <div className="space-y-3">
                                                {itemFields.map((field, index) => (
                                                    <ProductItemCard
                                                        key={field.id}
                                                        index={index}
                                                        form={form}
                                                        onRemove={() => removeItem(index)}
                                                    />
                                                ))}

                                                <button
                                                    type="button"
                                                    onClick={() => setPickerOpen(true)}
                                                    className="w-full text-center py-3 text-xs text-muted-foreground border border-dashed rounded-md hover:border-primary/40 hover:bg-muted/30 transition-colors cursor-pointer"
                                                >
                                                    <Plus className="size-3 inline mr-1" />
                                                    Weitere Produkte hinzufügen
                                                </button>
                                            </div>
                                        )}
                                    </section>
                                )}

                                {/* ============================== */}
                                {/* TAB 3: PREIS                   */}
                                {/* ============================== */}
                                {currentTab === "preis" && (
                                    <section className="space-y-6">
                                        <div>
                                            <h3 className="text-lg font-semibold">Preisgestaltung</h3>
                                            <p className="text-sm text-muted-foreground">
                                                Lege fest, wie der Preis des Menüs berechnet wird.
                                            </p>
                                        </div>

                                        <FormField
                                            control={form.control}
                                            name="price_mode"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Preismodus</FormLabel>
                                                    <Select
                                                        value={field.value}
                                                        onValueChange={field.onChange}
                                                    >
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="COMPUTED">
                                                                Berechnet – Summe der Produktpreise
                                                            </SelectItem>
                                                            <SelectItem value="FIXED">
                                                                Fixpreis – Fester Preis für das Menü
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {form.watch("price_mode") === "FIXED" && (
                                            <FormField
                                                control={form.control}
                                                name="price_amount"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Fixpreis</FormLabel>
                                                        <FormControl>
                                                            <InputCurrency placeholder="0,00" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        )}
                                    </section>
                                )}
                            </form>
                        </Form>
                    </Dialog.Body>

                    <Dialog.Footer className="sm:justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isSubmitting}
                        >
                            Abbrechen
                        </Button>
                        <Button
                            onClick={handleNext}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Wird gespeichert...
                                </>
                            ) : isLastTab ? (
                                isEdit ? "Speichern" : "Menü erstellen"
                            ) : (
                                "Weiter"
                            )}
                        </Button>
                    </Dialog.Footer>
                </Dialog.Content>
            </Dialog>

            {/* Rendered outside Dialog to avoid nested Radix modal conflicts */}
            <ProductPickerDrawer
                open={pickerOpen}
                onOpenChange={setPickerOpen}
                excludeIds={existingProductIds}
                onConfirm={handleProductsSelected}
            />
        </>
    );
}
