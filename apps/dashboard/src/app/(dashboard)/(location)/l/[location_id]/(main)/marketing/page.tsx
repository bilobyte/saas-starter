import { FeaturePlaceholderCard } from "@/components/common/feature-placeholder-card";
import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";

export default function LocationMarketingPage() {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Marketing</PageTitle>
                <PageDescription>Campaign and engagement controls for this location.</PageDescription>
            </PageHeader>

            <FeaturePlaceholderCard
                title="Marketing module deferred"
                description="The marketing route exists to keep navigation complete while feature work is planned."
                notes={[
                    "Plan campaign entities and delivery channels.",
                    "Decide integration boundary with customer segmentation.",
                ]}
            />
        </PageContainer>
    );
}
