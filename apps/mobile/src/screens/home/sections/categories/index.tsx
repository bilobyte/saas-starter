import { useCategories } from "@/modules/catalog";
import { CategoryList } from "./category-list";
import { SectionContainer, SectionHeader } from "@/components/layout/section";
import { EmptyState } from "../empty-state";

const CategoriesSection = () => {
    const { data } = useCategories()

    return (
        <SectionContainer paddingX={false}>
            <SectionHeader
                title="Kategorien"
                paddingX
            />
            {data && data.length > 0 ? (
                <CategoryList categories={data} />
            ) : (
                <EmptyState />
            )}
        </SectionContainer>
    );
};

export default CategoriesSection;
