"use client";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError, FieldGroup } from "@/components/ui/field";
import { useCreateLocation } from "@/modules/location/hooks/mutations";
import { useForm } from "react-hook-form";
import type { LocationCreateInput } from "@starter/types";

interface CreateLocationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateLocationDialog({ open, onOpenChange }: CreateLocationDialogProps) {
    const createLocation = useCreateLocation();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<LocationCreateInput>({
        defaultValues: {
            name: "",
            address_line1: "",
            city: "",
            postal_code: "",
            country: "Deutschland",
            country_code: "DE",
            currency_code: "EUR",
        },
    });

    const onSubmit = async (data: LocationCreateInput) => {
        await createLocation.mutateAsync(data);
        reset();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <Dialog.Content>
                <Dialog.Header>
                    <Dialog.Title>Neuen Standort anlegen</Dialog.Title>
                    <Dialog.Description>
                        Erstellen Sie einen neuen Standort fur Ihr Unternehmen.
                    </Dialog.Description>
                </Dialog.Header>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <Dialog.Body>
                        <FieldGroup>
                            <Field>
                                <FieldLabel>Name</FieldLabel>
                                <Input
                                    placeholder="z.B. Filiale Mitte"
                                    {...register("name", { required: "Name ist erforderlich" })}
                                />
                                <FieldError errors={[errors.name]} />
                            </Field>

                            <Field>
                                <FieldLabel>Adresse</FieldLabel>
                                <Input
                                    placeholder="Musterstr. 1"
                                    {...register("address_line1", { required: "Adresse ist erforderlich" })}
                                />
                                <FieldError errors={[errors.address_line1]} />
                            </Field>

                            <div className="grid grid-cols-[120px_1fr] gap-4">
                                <Field>
                                    <FieldLabel>PLZ</FieldLabel>
                                    <Input
                                        placeholder="10115"
                                        {...register("postal_code", { required: "PLZ ist erforderlich" })}
                                    />
                                    <FieldError errors={[errors.postal_code]} />
                                </Field>
                                <Field>
                                    <FieldLabel>Stadt</FieldLabel>
                                    <Input
                                        placeholder="Berlin"
                                        {...register("city", { required: "Stadt ist erforderlich" })}
                                    />
                                    <FieldError errors={[errors.city]} />
                                </Field>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field>
                                    <FieldLabel>Land</FieldLabel>
                                    <Input
                                        placeholder="Deutschland"
                                        {...register("country", { required: "Land ist erforderlich" })}
                                    />
                                    <FieldError errors={[errors.country]} />
                                </Field>
                                <Field>
                                    <FieldLabel>Landercode</FieldLabel>
                                    <Input
                                        placeholder="DE"
                                        maxLength={2}
                                        className="uppercase"
                                        {...register("country_code", { required: "Landercode ist erforderlich" })}
                                    />
                                    <FieldError errors={[errors.country_code]} />
                                </Field>
                            </div>

                            <Field>
                                <FieldLabel>Wahrung</FieldLabel>
                                <Input
                                    placeholder="EUR"
                                    maxLength={3}
                                    className="uppercase"
                                    {...register("currency_code", { required: "Wahrung ist erforderlich" })}
                                />
                                <FieldError errors={[errors.currency_code]} />
                            </Field>

                            {createLocation.isError && (
                                <p className="text-xs text-destructive">
                                    {createLocation.error.message}
                                </p>
                            )}
                        </FieldGroup>
                    </Dialog.Body>

                    <Dialog.Footer>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Abbrechen
                        </Button>
                        <Button type="submit" disabled={createLocation.isPending}>
                            {createLocation.isPending ? "Wird erstellt..." : "Standort erstellen"}
                        </Button>
                    </Dialog.Footer>
                </form>
            </Dialog.Content>
        </Dialog>
    );
}
