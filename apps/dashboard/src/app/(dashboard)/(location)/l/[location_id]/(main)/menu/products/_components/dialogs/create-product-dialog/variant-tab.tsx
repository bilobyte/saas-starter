"use client";

import { UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { InputCurrency } from "@/components/ui/input-currency";
import { CreateProductFormData } from "./create-product-dialog";

interface VariantTabProps {
    form: UseFormReturn<CreateProductFormData>;
}

export function VariantTab({ form }: VariantTabProps) {
    return (
        <section className="space-y-6">
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">Variante</h2>
                <p className="text-sm text-muted-foreground">
                    Definiere die erste Variante dieses Produkts. Weitere Varianten können auf der Produktdetailseite hinzugefügt werden.
                </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                    control={form.control}
                    name="variant.title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                                <Input placeholder="z.B. Standard, Klein, Groß" {...field} autoFocus />
                            </FormControl>
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="variant.price"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Preis</FormLabel>
                            <FormControl>
                                <InputCurrency placeholder="0,00" {...field} />
                            </FormControl>
                        </FormItem>
                    )}
                />
            </div>
        </section>
    );
}
