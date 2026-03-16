"use client";

import { useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, User, ArrowLeft, ArrowRight, Loader2, Check, MapPin } from "lucide-react";
import initialize from "@/modules/system/api/initialize";
import type { InitializeInput } from "@starter/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";

type Step = "user" | "organization" | "location";

type FormState = {
    error?: string;
    success?: boolean;
    locationId?: string;
};

const slideVariants = {
    enter: (direction: number) => ({
        x: direction > 0 ? 100 : -100,
        opacity: 0,
    }),
    center: {
        x: 0,
        opacity: 1,
    },
    exit: (direction: number) => ({
        x: direction < 0 ? 100 : -100,
        opacity: 0,
    }),
};

const iconVariants = {
    initial: { scale: 0.8, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.8, opacity: 0 },
};

async function submitSetup(
    _prevState: FormState,
    formData: FormData
): Promise<FormState> {
    const input: InitializeInput = {
        user: {
            email: formData.get("email") as string,
            password: formData.get("password") as string,
            displayName: formData.get("displayName") as string | undefined,
        },
        organization: {
            name: formData.get("organizationName") as string,
        },
        location: {
            name: formData.get("locationName") as string,
            address_line1: formData.get("address") as string,
            city: formData.get("city") as string,
            postal_code: formData.get("postalCode") as string,
            country: formData.get("country") as string,
            country_code: "DE",
            currency_code: "EUR",
        },
    };

    const { error, data } = await initialize(input);

    if (error) {
        console.log(error);
        return { error: error.message ?? "Einrichtung fehlgeschlagen" };
    }

    const supabase = getSupabaseBrowserClient()
    await supabase.auth.setSession(data.session)

    return { success: true };
}

export function SetupForm() {
    const [step, setStep] = useState<Step>("user");
    const [direction, setDirection] = useState(0);
    const [state, formAction, isPending] = useActionState(submitSetup, {});

    const [userData, setUserData] = useState({
        email: "",
        password: "",
        displayName: "",
        organizationName: "",
        locationName: "",
        address: "",
        city: "",
        postalCode: "",
        country: "Deutschland",
    });

    const isUserStepValid = userData.email && userData.password;
    const isOrgStepValid = userData.organizationName;
    const isLocationStepValid = userData.locationName && userData.address && userData.city;

    const handleNextStep = () => {
        if (step === "user" && isUserStepValid) {
            setDirection(1);
            setStep("organization");
        } else if (step === "organization" && isOrgStepValid) {
            setDirection(1);
            setStep("location");
        }
    };

    const handlePrevStep = () => {
        setDirection(-1);
        if (step === "organization") {
            setStep("user");
        } else if (step === "location") {
            setStep("organization");
        }
    };

    if (state.success) {
        return (
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
            >
                <Card className="w-full max-w-md shadow-lg">
                    <CardContent className="pt-8 pb-8 text-center space-y-4">
                        <motion.div
                            className="flex justify-center"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", delay: 0.2, stiffness: 200 }}
                        >
                            <div className="rounded-full bg-green-100 p-3">
                                <Check className="h-8 w-8 text-green-600" />
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <CardTitle className="text-xl">Einrichtung abgeschlossen!</CardTitle>
                            <CardDescription className="mt-2">
                                Ihr Restaurant-System wurde erfolgreich eingerichtet.
                            </CardDescription>
                        </motion.div>
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            <Button onClick={() => window.location.href = `/${state.locationId}`} className="w-full">
                                Zum Dashboard
                            </Button>
                        </motion.div>
                    </CardContent>
                </Card>
            </motion.div>
        );
    }

    const getStepIcon = () => {
        switch (step) {
            case "user": return <User className="h-10 w-10 text-primary" />;
            case "organization": return <Building2 className="h-10 w-10 text-primary" />;
            case "location": return <MapPin className="h-10 w-10 text-primary" />;
        }
    };

    const getStepTitle = () => {
        switch (step) {
            case "user": return "Ihr Konto erstellen";
            case "organization": return "Organisation anlegen";
            case "location": return "Standort einrichten";
        }
    };

    const getStepDescription = () => {
        switch (step) {
            case "user": return "Erstellen Sie Ihr Administrator-Konto";
            case "organization": return "Geben Sie die Details Ihres Restaurants ein";
            case "location": return "Richten Sie Ihren ersten Standort ein";
        }
    };

    return (
        <Card className="w-full max-w-md shadow-lg overflow-hidden">
            <CardHeader className="space-y-1 text-center">
                <div className="flex justify-center mb-2 h-10">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            variants={iconVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{ duration: 0.2 }}
                        >
                            {getStepIcon()}
                        </motion.div>
                    </AnimatePresence>
                </div>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -10, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <CardTitle className="text-2xl font-bold">
                            {getStepTitle()}
                        </CardTitle>
                        <CardDescription className="mt-1">
                            {getStepDescription()}
                        </CardDescription>
                    </motion.div>
                </AnimatePresence>
            </CardHeader>
            <CardContent>
                <form action={formAction}>
                    <input type="hidden" name="email" value={userData.email} />
                    <input type="hidden" name="password" value={userData.password} />
                    <input type="hidden" name="displayName" value={userData.displayName} />
                    <input type="hidden" name="organizationName" value={userData.organizationName} />
                    <input type="hidden" name="locationName" value={userData.locationName} />
                    <input type="hidden" name="address" value={userData.address} />
                    <input type="hidden" name="city" value={userData.city} />
                    <input type="hidden" name="postalCode" value={userData.postalCode} />
                    <input type="hidden" name="country" value={userData.country} />

                    <div className="relative">
                        <AnimatePresence mode="wait" custom={direction}>
                            {step === "user" && (
                                <motion.div
                                    key="user"
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                    className="space-y-4"
                                >
                                    <div className="space-y-2">
                                        <Label htmlFor="displayName">Name (optional)</Label>
                                        <Input
                                            id="displayName"
                                            type="text"
                                            placeholder="Max Mustermann"
                                            value={userData.displayName}
                                            onChange={(e) => setUserData(prev => ({ ...prev, displayName: e.target.value }))}
                                            disabled={isPending}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">E-Mail *</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="admin@restaurant.de"
                                            value={userData.email}
                                            onChange={(e) => setUserData(prev => ({ ...prev, email: e.target.value }))}
                                            required
                                            disabled={isPending}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password">Passwort *</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            placeholder="Mindestens 8 Zeichen"
                                            value={userData.password}
                                            onChange={(e) => setUserData(prev => ({ ...prev, password: e.target.value }))}
                                            required
                                            minLength={8}
                                            disabled={isPending}
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        className="w-full"
                                        onClick={handleNextStep}
                                        disabled={!isUserStepValid}
                                    >
                                        Weiter
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </motion.div>
                            )}

                            {step === "organization" && (
                                <motion.div
                                    key="organization"
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                    className="space-y-4"
                                >
                                    <div className="space-y-2">
                                        <Label htmlFor="organizationName">Restaurant-Name *</Label>
                                        <Input
                                            id="organizationName"
                                            name="organizationName"
                                            type="text"
                                            placeholder="Mein Restaurant"
                                            value={userData.organizationName}
                                            onChange={(e) => setUserData(prev => ({ ...prev, organizationName: e.target.value }))}
                                            required
                                            disabled={isPending}
                                            autoFocus
                                        />
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handlePrevStep}
                                            disabled={isPending}
                                            className="flex-1"
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Zurück
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={handleNextStep}
                                            disabled={!isOrgStepValid}
                                            className="flex-1"
                                        >
                                            Weiter
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </motion.div>
                            )}

                            {step === "location" && (
                                <motion.div
                                    key="location"
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                    className="space-y-4"
                                >
                                    <div className="space-y-2">
                                        <Label htmlFor="locationName">Standortname *</Label>
                                        <Input
                                            id="locationName"
                                            type="text"
                                            placeholder="Hauptstandort"
                                            value={userData.locationName}
                                            onChange={(e) => setUserData(prev => ({ ...prev, locationName: e.target.value }))}
                                            required
                                            disabled={isPending}
                                            autoFocus
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="address">Adresse *</Label>
                                        <Input
                                            id="address"
                                            type="text"
                                            placeholder="Hauptstraße 1"
                                            value={userData.address}
                                            onChange={(e) => setUserData(prev => ({ ...prev, address: e.target.value }))}
                                            required
                                            disabled={isPending}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="postalCode">PLZ</Label>
                                            <Input
                                                id="postalCode"
                                                type="text"
                                                placeholder="12345"
                                                value={userData.postalCode}
                                                onChange={(e) => setUserData(prev => ({ ...prev, postalCode: e.target.value }))}
                                                disabled={isPending}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="city">Stadt *</Label>
                                            <Input
                                                id="city"
                                                type="text"
                                                placeholder="Berlin"
                                                value={userData.city}
                                                onChange={(e) => setUserData(prev => ({ ...prev, city: e.target.value }))}
                                                required
                                                disabled={isPending}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="country">Land</Label>
                                        <Input
                                            id="country"
                                            type="text"
                                            placeholder="Deutschland"
                                            value={userData.country}
                                            onChange={(e) => setUserData(prev => ({ ...prev, country: e.target.value }))}
                                            disabled={isPending}
                                        />
                                    </div>

                                    <AnimatePresence>
                                        {state.error && (
                                            <motion.p
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="text-sm text-destructive text-center"
                                            >
                                                {state.error}
                                            </motion.p>
                                        )}
                                    </AnimatePresence>

                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handlePrevStep}
                                            disabled={isPending}
                                            className="flex-1"
                                        >
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Zurück
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={isPending || !isLocationStepValid}
                                            className="flex-1"
                                        >
                                            {isPending ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Erstellen...
                                                </>
                                            ) : (
                                                "Einrichten"
                                            )}
                                        </Button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
