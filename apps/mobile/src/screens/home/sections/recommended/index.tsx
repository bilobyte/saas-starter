import { SectionHeader } from "@/components/layout/section";

import { ContainerView } from "@/components/layout/container";
import { useProducts } from "@/modules/catalog";
import { MenuItemsList } from "./item-list";
import { EmptyState } from "../empty-state";

const RecommendedSection = () => {
    const { data } = useProducts();

    return (
        <ContainerView>
            <SectionHeader
                title="Für dich"
            />
            {data && data.length > 0 ? (
                <MenuItemsList items={data} />
            ) : (
                <EmptyState />
            )}
        </ContainerView>
    )
}

export default RecommendedSection
