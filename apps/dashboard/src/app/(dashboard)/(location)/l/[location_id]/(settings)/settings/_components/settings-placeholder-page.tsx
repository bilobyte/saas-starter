import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { FeaturePlaceholderCard } from "@/components/common/feature-placeholder-card";

type SettingsPlaceholderPageProps = {
    title: string;
    description: string;
    notes?: string[];
    action?: {
        label: string;
        href: string;
    };
};

export function SettingsPlaceholderPage({
    title,
    description,
    notes,
    action,
}: SettingsPlaceholderPageProps) {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>{title}</PageTitle>
                <PageDescription>{description}</PageDescription>
            </PageHeader>

            <FeaturePlaceholderCard
                title={`${title} configuration`}
                description="This settings section is now route-complete and ready for API integration."
                notes={notes}
                primaryAction={action}
            />
        </PageContainer>
    );
}
