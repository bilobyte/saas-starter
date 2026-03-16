import { PageContainer } from "@/components/layout/page-layout";
import BundleEditor from "@/modules/catalog/components_deprecated/BundleEditor/bundle-editor";

export default function NewBundlePage() {
    return (
        <PageContainer>
            <BundleEditor mode="create" />
        </PageContainer>
    );
}
