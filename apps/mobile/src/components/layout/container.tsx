import { View, ViewProps } from "react-native";
import { cn } from "@/lib/utils";

interface ContainerProps extends ViewProps {
    children: React.ReactNode;
    paddingX?: boolean
    marginBottom?: boolean
    className?: string;
}

export const ContainerView = ({
    children,
    className,
    paddingX = true,
    marginBottom = true,
    ...props
}: ContainerProps) => {
    return (
        <View
            className={cn(
                paddingX ? "px-5" : "",
                marginBottom ? "mb-4" : "",
                className)}
            {...props}
        >
            {children}
        </View>
    );
};