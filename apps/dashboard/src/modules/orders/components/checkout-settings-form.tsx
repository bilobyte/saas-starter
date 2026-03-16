"use client";

import { useEffect, useMemo, useState } from "react";
import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useLocations } from "@/modules/location/hooks/queries";
import { centsToEurosString, eurosInputToCents } from "@/lib/utils/money";
import { useCheckoutSettings, useUpdateCheckoutSettings } from "../hooks";

export function CheckoutSettingsForm() {
    const locationsQuery = useLocations();

    const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);

    useEffect(() => {
        if (selectedLocationId) return;

        const manageable = locationsQuery.data?.find((location) => location.can_manage);
        if (manageable) {
            setSelectedLocationId(manageable.id);
        }
    }, [locationsQuery.data, selectedLocationId]);

    const settingsQuery = useCheckoutSettings(selectedLocationId ?? undefined);
    const updateSettingsMutation = useUpdateCheckoutSettings();

    const [taxRatePercent, setTaxRatePercent] = useState("0");
    const [serviceFee, setServiceFee] = useState("0,00");
    const [deliveryBaseFee, setDeliveryBaseFee] = useState("0,00");
    const [deliveryFreeThreshold, setDeliveryFreeThreshold] = useState("0,00");
    const [minOrderAmount, setMinOrderAmount] = useState("0,00");
    const [isDeliveryEnabled, setIsDeliveryEnabled] = useState(true);
    const [isPickupEnabled, setIsPickupEnabled] = useState(true);

    useEffect(() => {
        if (!settingsQuery.data) return;

        const settings = settingsQuery.data;

        setTaxRatePercent((settings.tax_rate_bps / 100).toFixed(2));
        setServiceFee(centsToEurosString(settings.service_fee));
        setDeliveryBaseFee(centsToEurosString(settings.delivery_base_fee));
        setDeliveryFreeThreshold(centsToEurosString(settings.delivery_free_threshold));
        setMinOrderAmount(centsToEurosString(settings.min_order_amount));
        setIsDeliveryEnabled(settings.is_delivery_enabled);
        setIsPickupEnabled(settings.is_pickup_enabled);
    }, [settingsQuery.data]);

    const manageableLocations = useMemo(
        () => (locationsQuery.data ?? []).filter((location) => location.can_manage),
        [locationsQuery.data]
    );

    const handleSave = async () => {
        if (!selectedLocationId) return;

        const taxRateNumber = Number(taxRatePercent);
        const taxRateBps = Number.isFinite(taxRateNumber)
            ? Math.round(Math.max(0, taxRateNumber) * 100)
            : 0;

        await updateSettingsMutation.mutateAsync({
            locationId: selectedLocationId,
            input: {
                tax_rate_bps: taxRateBps,
                service_fee: eurosInputToCents(serviceFee) ?? 0,
                delivery_base_fee: eurosInputToCents(deliveryBaseFee) ?? 0,
                delivery_free_threshold: eurosInputToCents(deliveryFreeThreshold) ?? 0,
                min_order_amount: eurosInputToCents(minOrderAmount) ?? 0,
                is_delivery_enabled: isDeliveryEnabled,
                is_pickup_enabled: isPickupEnabled,
            },
        });
    };

    return (
        <PageContainer className="gap-6">
            <PageHeader>
                <PageTitle>Pricing & Taxes</PageTitle>
                <PageDescription>
                    Konfiguriere Steuer- und Lieferregeln pro Standort.
                </PageDescription>
            </PageHeader>

            <Card>
                <CardHeader>
                    <CardTitle>Standort</CardTitle>
                    <CardDescription>Wähle den Standort, dessen Checkout-Regeln du bearbeiten willst.</CardDescription>
                </CardHeader>
                <CardContent>
                    {locationsQuery.isLoading && (
                        <p className="text-sm text-muted-foreground">Lade Standorte...</p>
                    )}

                    {locationsQuery.isError && (
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-destructive">Standorte konnten nicht geladen werden.</p>
                            <Button variant="outline" size="sm" onClick={() => locationsQuery.refetch()}>
                                Erneut laden
                            </Button>
                        </div>
                    )}

                    {!locationsQuery.isLoading && manageableLocations.length === 0 && (
                        <p className="text-sm text-muted-foreground">Keine verwaltbaren Standorte gefunden.</p>
                    )}

                    {manageableLocations.length > 0 && (
                        <Select
                            value={selectedLocationId ?? undefined}
                            onValueChange={setSelectedLocationId}
                        >
                            <SelectTrigger className="w-full max-w-sm">
                                <SelectValue placeholder="Standort wählen" />
                            </SelectTrigger>
                            <SelectContent>
                                {manageableLocations.map((location) => (
                                    <SelectItem key={location.id} value={location.id}>
                                        {location.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </CardContent>
            </Card>

            {selectedLocationId && (
                <Card>
                    <CardHeader>
                        <CardTitle>Checkout Einstellungen</CardTitle>
                        <CardDescription>
                            Steuern, Lieferkosten und Mindestbestellwerte.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {settingsQuery.isLoading && (
                            <p className="text-sm text-muted-foreground">Lade Einstellungen...</p>
                        )}

                        {settingsQuery.isError && (
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-sm text-destructive">Einstellungen konnten nicht geladen werden.</p>
                                <Button variant="outline" size="sm" onClick={() => settingsQuery.refetch()}>
                                    Erneut laden
                                </Button>
                            </div>
                        )}

                        {settingsQuery.data && (
                            <>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="tax-rate">Tax Rate (%)</Label>
                                        <Input
                                            id="tax-rate"
                                            type="number"
                                            min={0}
                                            max={100}
                                            step={0.01}
                                            value={taxRatePercent}
                                            onChange={(event) => setTaxRatePercent(event.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="min-order">Min Order Amount (€)</Label>
                                        <Input
                                            id="min-order"
                                            value={minOrderAmount}
                                            onChange={(event) => setMinOrderAmount(event.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="service-fee">Service Fee (€)</Label>
                                        <Input
                                            id="service-fee"
                                            value={serviceFee}
                                            onChange={(event) => setServiceFee(event.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="delivery-base-fee">Delivery Base Fee (€)</Label>
                                        <Input
                                            id="delivery-base-fee"
                                            value={deliveryBaseFee}
                                            onChange={(event) => setDeliveryBaseFee(event.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="free-threshold">Free Delivery Threshold (€)</Label>
                                        <Input
                                            id="free-threshold"
                                            value={deliveryFreeThreshold}
                                            onChange={(event) => setDeliveryFreeThreshold(event.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="flex items-center justify-between rounded-md border p-3">
                                        <div>
                                            <p className="text-sm font-medium">Delivery enabled</p>
                                            <p className="text-xs text-muted-foreground">Erlaube Lieferbestellungen</p>
                                        </div>
                                        <Switch checked={isDeliveryEnabled} onCheckedChange={setIsDeliveryEnabled} />
                                    </div>
                                    <div className="flex items-center justify-between rounded-md border p-3">
                                        <div>
                                            <p className="text-sm font-medium">Pickup enabled</p>
                                            <p className="text-xs text-muted-foreground">Erlaube Abholbestellungen</p>
                                        </div>
                                        <Switch checked={isPickupEnabled} onCheckedChange={setIsPickupEnabled} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Button onClick={handleSave} disabled={updateSettingsMutation.isPending}>
                                        {updateSettingsMutation.isPending ? "Speichern..." : "Einstellungen speichern"}
                                    </Button>
                                    {updateSettingsMutation.isError && (
                                        <span className="text-xs text-destructive">Speichern fehlgeschlagen.</span>
                                    )}
                                    {updateSettingsMutation.isSuccess && (
                                        <span className="text-xs text-emerald-600">Gespeichert.</span>
                                    )}
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            )}
        </PageContainer>
    );
}
