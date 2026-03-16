"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMyProfile, useUpdateMyProfile } from "@/modules/user-profile/hooks";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { useProfileDialog } from "../context/profile-dialog-context";

const profileFormSchema = z.object({
    first_name: z.string().trim().min(1, "Vorname ist erforderlich"),
    last_name: z.string().trim().optional().or(z.literal("")),
    display_name: z.string().trim().optional().or(z.literal("")),
    phone: z.string().trim().optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

function ProfileDialogSkeleton() {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-9 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-9 w-full" />
                </div>
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-full" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-9 w-full" />
            </div>
        </div>
    );
}

export function ProfileDialog() {
    const { isOpen, closeProfileDialog } = useProfileDialog();
    const { data: profile, isLoading } = useMyProfile();
    const updateProfile = useUpdateMyProfile();

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            display_name: "",
            phone: "",
        },
    });

    useEffect(() => {
        if (isOpen && profile) {
            form.reset({
                first_name: profile.first_name ?? "",
                last_name: profile.last_name ?? "",
                display_name: profile.display_name ?? "",
                phone: profile.phone ?? "",
            });
        }
    }, [isOpen, profile, form]);

    const onSubmit = async (values: ProfileFormValues) => {
        await updateProfile.mutateAsync({
            first_name: values.first_name || null,
            last_name: values.last_name || null,
            display_name: values.display_name || null,
            phone: values.phone || null,
        });
        closeProfileDialog();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && closeProfileDialog()}>
            <Dialog.Content className="max-w-xl">
                <Dialog.Header>
                    <Dialog.Title>Profil bearbeiten</Dialog.Title>
                    <Dialog.Description>
                        Aktualisiere deine persönlichen Informationen.
                    </Dialog.Description>
                </Dialog.Header>

                {isLoading || !profile ? (
                    <>
                        <Dialog.Body>
                            <ProfileDialogSkeleton />
                        </Dialog.Body>
                        <Dialog.Footer>
                            <Dialog.Close asChild>
                                <Button variant="outline" type="button">
                                    Abbrechen
                                </Button>
                            </Dialog.Close>
                            <Button disabled>Speichern</Button>
                        </Dialog.Footer>
                    </>
                ) : (
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="flex flex-1 flex-col overflow-hidden"
                        >
                            <Dialog.Body className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="first_name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Vorname</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Vorname" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="last_name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nachname</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Nachname" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="display_name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Anzeigename</FormLabel>
                                            <FormControl>
                                                <Input placeholder="z.B. Max M." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Telefon</FormLabel>
                                            <FormControl>
                                                <Input placeholder="+49 123 456789" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </Dialog.Body>

                            <Dialog.Footer>
                                <Dialog.Close asChild>
                                    <Button variant="outline" type="button">
                                        Abbrechen
                                    </Button>
                                </Dialog.Close>
                                <Button type="submit" disabled={updateProfile.isPending}>
                                    {updateProfile.isPending && (
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                    )}
                                    Speichern
                                </Button>
                            </Dialog.Footer>
                        </form>
                    </Form>
                )}
            </Dialog.Content>
        </Dialog>
    );
}
