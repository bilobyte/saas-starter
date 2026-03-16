"use client";

import { useParams, useRouter } from "next/navigation";
import { PageContainer } from "@/components/layout/page-layout";
import { Button } from "@/components/ui/button";
import { useProduct } from "@/modules/catalog/hooks/queries";
import { useBreadcrumbDynamic } from "@/components/layout/breadcrumbs/breadcrumbs-context";
import { GeneralCard } from "./_components/cards/general-card";
import { VariantsCard } from "./_components/cards/variants-card";
import { PageGridLayout } from "@/components/layout/page-grid-layout";
import { ProductDetailSkeleton } from "@/app/(dashboard)/(organization)/(main)/products/[product_id]/_components/product-detail-skeleton";

export default function LocationProductDetailsPage() {
    const { product_id } = useParams<{ product_id: string }>();
    const router = useRouter();
    const { data: product, isLoading, isError } = useProduct(product_id, { include: ["*"] });

    useBreadcrumbDynamic(product_id, product?.title || "Laden...");

    const isManagedProduct = product?.managed_by === "organization";

    if (isError) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">Produkt konnte nicht geladen werden.</p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>
                        Zurück
                    </Button>
                </div>
            </PageContainer>
        );
    }

    if (isLoading || !product) {
        return (
            <PageContainer>
                <ProductDetailSkeleton />
            </PageContainer>
        );
    }

    return (
        <PageGridLayout
            main={
                <>
                    <GeneralCard product={product} readonly={isManagedProduct} />
                    <VariantsCard product={product} readonly={isManagedProduct} />
                </>
            }
        />
    );
}
