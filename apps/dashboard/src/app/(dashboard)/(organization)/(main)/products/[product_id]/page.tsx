"use client";

import { useParams, useRouter } from "next/navigation";
import { PageContainer } from "@/components/layout/page-layout";
import { Button } from "@/components/ui/button";
import { useProductDefinition } from "@/modules/catalog/hooks/queries";
import { ProductDetailSkeleton } from "./_components/product-detail-skeleton";
import { PageGridLayout } from "@/components/layout/page-grid-layout";
import { ModifiersCard, ProductGeneralCard, TagsCard, VariantsCard } from "./_components/cards";

export default function ProductDetailsPage() {
    const { product_id } = useParams<{ product_id: string }>();
    const router = useRouter();

    const { data: product, isLoading, isError } = useProductDefinition(product_id, { include: ["*"] });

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
                    <ProductGeneralCard product={product} />
                    <VariantsCard product={product} />
                    <ModifiersCard product={product} />
                </>
            }
            side={
                <>
                    <TagsCard product={product} />
                </>
            }
        />
    );
}
