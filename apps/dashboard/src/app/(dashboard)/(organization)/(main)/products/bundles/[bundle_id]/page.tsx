"use client";

import { useParams, useRouter } from "next/navigation";
import {
    PageHeader,
    PageContainer,
    PageTitle,
} from "@/components/layout/page-layout";
import { Button } from "@/components/ui/button";
import { useBundle } from "@/modules/catalog/hooks/queries";
import { BundleDetailSkeleton } from "./_components/bundle-detail-skeleton";
import { GeneralCard } from "./_components/cards/general-card";
import { ProductsCard } from "./_components/cards/products-card";
import { PricingCard } from "./_components/cards/pricing-card";
import { StatusCard } from "./_components/cards/status-card";

export default function BundleDetailsPage() {
    const { bundle_id } = useParams<{ bundle_id: string }>();
    const router = useRouter();

    const { data: bundle, isLoading, isError } = useBundle(bundle_id);

    if (isError) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">Menü konnte nicht geladen werden.</p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>
                        Zurück
                    </Button>
                </div>
            </PageContainer>
        );
    }

    if (isLoading || !bundle) {
        return (
            <PageContainer>
                <BundleDetailSkeleton />
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>{bundle.name}</PageTitle>
            </PageHeader>

            <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
                <div className="space-y-4">
                    <GeneralCard bundle={bundle} />
                    <ProductsCard bundle={bundle} />
                </div>

                <div className="space-y-4">
                    <PricingCard bundle={bundle} />
                    <StatusCard bundle={bundle} />
                </div>
            </div>
        </PageContainer>
    );
}
