import { ContainerView } from "@/components/layout/container";
import { Text } from "react-native";

const GreetingSection = () => {
    return (
        <ContainerView>
            <Text className="text-surface-500 dark:text-surface-400 text-base">
                Guten Appetit! 👋
            </Text>
            <Text className="text-surface-900 dark:text-surface-50 text-2xl font-bold mt-1">
                Was möchtest du heute?
            </Text>
        </ContainerView>
    );
};

export default GreetingSection;