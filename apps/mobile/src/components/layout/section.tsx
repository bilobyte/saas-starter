import { Text, TouchableOpacity, View } from "react-native";
import { cn } from "@/lib/utils";
import { ContainerView } from "./container";

type SectionHeaderProps = {
    title: string | React.ReactNode;
    action?: React.ReactNode;
    paddingX?: boolean;
    className?: string;
}

export const SectionHeader = ({ title, action, paddingX = false, className }: SectionHeaderProps) => {
    return (
        <View className={cn("flex-row items-center justify-between mb-4", paddingX ? "px-4" : "", className)}>
            <Text className="text-xl font-bold text-surface-900 dark:text-surface-50">{title}</Text>
            {action}
        </View>
    )
}

type SectionContainerProps = {
    children: React.ReactNode;
    className?: string;
    paddingX?: boolean;
    marginBottom?: boolean;
}

export const SectionContainer = ({ children, className, paddingX = true, marginBottom = true }: SectionContainerProps) => {
    return (
        <ContainerView paddingX={paddingX} marginBottom={marginBottom} className={className}>
            {children}
        </ContainerView>
    )
}