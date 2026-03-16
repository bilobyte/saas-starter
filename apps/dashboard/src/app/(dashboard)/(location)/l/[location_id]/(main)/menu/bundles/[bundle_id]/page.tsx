import { PageContainer } from "@/components/layout/page-layout";
import BundleEditor from "@/modules/catalog/components_deprecated/BundleEditor/bundle-editor";

interface PageProps {
    params: Promise<{ location_id: string; bundle_id: string }>;
}

export default async function EditBundlePage({ params }: PageProps) {
    const { bundle_id } = await params;

    return (
        <PageContainer>
            <BundleEditor
                bundleId={bundle_id}
                mode="edit"
            />
        </PageContainer>
    );
}
