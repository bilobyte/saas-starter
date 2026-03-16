"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateBundle } from "@/modules/catalog/hooks/mutations";
import type { AdminBundle, BundlePriceMode } from "@starter/types";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Drawer } from "@/components/ui/drawer";
import { InputCurrency } from "@/components/ui/input-currency";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";

interface EditPricingDrawerProps {
    bundle: AdminBundle;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const pricingFormSchema = z.object({
    price_mode: z.enum(["FIXED", "COMPUTED"]),
    price_amount: z.string().default("0"),
});

type PricingFormValues = z.infer<typeof pricingFormSchema>;

export function EditPricingDrawer({ bundle, open, onOpenChange }: EditPricingDrawerProps) {
    const updateBundle = useUpdateBundle();

    const form = useForm<PricingFormValues>({
        resolver: zodResolver(pricingFormSchema) as any,
        defaultValues: {
            price_mode: bundle.price_mode,
            price_amount: centsToEurosString(bundle.price_amount ?? 0),
        },
    });

    const priceMode = form.watch("price_mode");

    useEffect(() => {
        if (open) {
            form.reset({
                price_mode: bundle.price_mode,
                price_amount: centsToEurosString(bundle.price_amount ?? 0),
            });
        }
    }, [open, bundle, form]);

    const onSubmit = async (values: PricingFormValues) => {
        await updateBundle.mutateAsync({
            id: bundle.id,
            input: {
                price_mode: values.price_mode as BundlePriceMode,
                price_amount: values.price_mode === "FIXED"
                    ? (eurosInputToCents(values.price_amount) || 0)
                    : undefined,
            },
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Preisgestaltung bearbeiten</Drawer.Title>
                    <Drawer.Description>
                        Lege fest, wie der Preis des Menüs berechnet wird.
                    </Drawer.Description>
                </Drawer.Header>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex flex-1 flex-col overflow-hidden"
                    >
                        <Drawer.Body className="space-y-6">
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
                                                <SelectTrigger className="w-full">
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

                            {priceMode === "FIXED" && (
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
                        </Drawer.Body>

                        <Drawer.Footer>
                            <Drawer.Close asChild>
                                <Button variant="outline" type="button">
                                    Abbrechen
                                </Button>
                            </Drawer.Close>
                            <Button type="submit" disabled={updateBundle.isPending}>
                                {updateBundle.isPending && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}
                                Speichern
                            </Button>
                        </Drawer.Footer>
                    </form>
                </Form>
            </Drawer.Content>
        </Drawer>
    );
}
