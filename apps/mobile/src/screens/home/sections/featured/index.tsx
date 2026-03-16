import { Text, TouchableOpacity } from "react-native";
import { FeaturedCarousel } from "./featured-carousel";
import { useProducts } from "@/modules/catalog/hooks/queries";
import { SystemTagKey } from "@starter/types";
import { Ionicons } from "@expo/vector-icons";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors } from "@/constants/theme";
import { SectionContainer, SectionHeader } from "@/components/layout/section";

const FeaturedSection = () => {
    const { data } = useProducts({
        tag_key: "popular" as SystemTagKey
    })
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    return (
        <SectionContainer paddingX={false}>
            <SectionHeader
                paddingX
                title="Beliebt 🔥"
                action={
                    <TouchableOpacity className="flex-row items-center" activeOpacity={0.7}>
                        <Text className="text-primary-500 font-semibold mr-1">Alle anzeigen</Text>
                        <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                    </TouchableOpacity>
                }
            />
            <FeaturedCarousel items={data || []} />
        </SectionContainer>
    );
};

export default FeaturedSection;
