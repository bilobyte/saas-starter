"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AdminLocation } from "@starter/types";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { useUpdateLocation } from "@/modules/location/hooks/mutations";

const formSchema = z.object({
    name: z.string().trim().min(1, "Name ist erforderlich"),
    address_line1: z.string().trim().min(1, "Adresse ist erforderlich"),
    address_line2: z.string().trim().optional(),
    postal_code: z.string().trim().min(1, "PLZ ist erforderlich"),
    city: z.string().trim().min(1, "Stadt ist erforderlich"),
    country: z.string().trim().min(1, "Land ist erforderlich"),
    country_code: z.string().trim().min(2, "Ländercode ist erforderlich").max(2, "Ländercode muss 2 Zeichen haben"),
    currency_code: z.string().trim().min(3, "Währung ist erforderlich").max(3, "Währung muss 3 Zeichen haben"),
    timezone: z.string().trim().min(1, "Zeitzone ist erforderlich"),
    is_active: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

interface EditLocationGeneralDrawerProps {
    location: AdminLocation;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

function toFormValues(location: AdminLocation): FormValues {
    return {
        name: location.name,
        address_line1: location.address_line1,
        address_line2: location.address_line2 ?? "",
        postal_code: location.postal_code,
        city: location.city,
        country: location.country,
        country_code: location.country_code,
        currency_code: location.currency_code,
        timezone: location.timezone,
        is_active: location.is_active,
    };
}

export function EditLocationGeneralDrawer({
    location,
    open,
    onOpenChange,
}: EditLocationGeneralDrawerProps) {
    const updateLocation = useUpdateLocation();

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: toFormValues(location),
    });

    useEffect(() => {
        if (!open) return;
        form.reset(toFormValues(location));
    }, [open, location, form]);

    const onSubmit = async (values: FormValues) => {
        await updateLocation.mutateAsync({
            id: location.id,
            input: {
                name: values.name,
                address_line1: values.address_line1,
                address_line2: values.address_line2 || undefined,
                postal_code: values.postal_code,
                city: values.city,
                country: values.country,
                country_code: values.country_code.toUpperCase(),
                currency_code: values.currency_code.toUpperCase(),
                timezone: values.timezone,
                is_active: values.is_active,
            },
        });
        onOpenChange(false);
    };

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <Drawer.Content>
                <Drawer.Header>
                    <Drawer.Title>Standortdaten bearbeiten</Drawer.Title>
                    <Drawer.Description>
                        Bearbeite die Basisdaten dieser Location.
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
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input autoFocus placeholder="z.B. Filiale Mitte" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="address_line1"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Adresse</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Musterstr. 1" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="address_line2"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Adresszusatz</FormLabel>
                                        <FormControl>
                                            <Input placeholder="z.B. 2. Etage" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="postal_code"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>PLZ</FormLabel>
                                            <FormControl>
                                                <Input placeholder="10115" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="city"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Stadt</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Berlin" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="country"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Land</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Deutschland" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="country_code"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Ländercode</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="DE"
                                                    maxLength={2}
                                                    className="uppercase"
                                                    {...field}
                                                    onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="currency_code"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Währung</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="EUR"
                                                    maxLength={3}
                                                    className="uppercase"
                                                    {...field}
                                                    onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="timezone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Zeitzone</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Europe/Berlin" {...field} />
                                            </FormControl>
                                            <FormDescription>
                                                IANA-Zeitzone, z.B. `Europe/Berlin`.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="is_active"
                                render={({ field }) => (
                                    <FormItem className="flex items-center justify-between rounded-md border p-3">
                                        <div className="space-y-1">
                                            <FormLabel className="mb-0">Location aktiv</FormLabel>
                                            <FormDescription>
                                                Deaktivierte Locations bleiben erhalten, sind aber operativ ausgeschaltet.
                                            </FormDescription>
                                        </div>
                                        <FormControl>
                                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />

                            {updateLocation.isError && (
                                <p className="text-sm text-destructive">
                                    {updateLocation.error.message}
                                </p>
                            )}
                        </Drawer.Body>

                        <Drawer.Footer>
                            <Drawer.Close asChild>
                                <Button variant="outline" type="button">
                                    Abbrechen
                                </Button>
                            </Drawer.Close>
                            <Button type="submit" disabled={updateLocation.isPending}>
                                {updateLocation.isPending && (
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
