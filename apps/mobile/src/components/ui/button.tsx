import React from 'react';
import { TouchableOpacity, Text, View, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { palette } from '@/constants/theme';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'gradient';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
    children: React.ReactNode;
    onPress?: () => void;
    variant?: ButtonVariant;
    size?: ButtonSize;
    disabled?: boolean;
    loading?: boolean;
    icon?: React.ReactNode;
    iconRight?: React.ReactNode;
    fullWidth?: boolean;
    className?: string;
}

export function Button({
    children,
    onPress,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    icon,
    iconRight,
    fullWidth = false,
    className,
}: ButtonProps) {
    const sizeClasses = {
        sm: 'px-4 py-2',
        md: 'px-6 py-3',
        lg: 'px-8 py-4',
    };

    const textSizeClasses = {
        sm: 'text-sm',
        md: 'text-base',
        lg: 'text-lg',
    };

    const baseClasses = cn(
        'rounded-2xl items-center justify-center flex-row',
        sizeClasses[size],
        fullWidth && 'w-full',
        disabled && 'opacity-50'
    );

    const textBaseClasses = cn(
        'font-bold',
        textSizeClasses[size],
        icon && 'ml-2',
        iconRight && 'mr-2'
    );

    const isDisabled = disabled || loading;

    if (variant === 'gradient') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={isDisabled}
                activeOpacity={0.9}
                className={cn(fullWidth && 'flex-1', className)}
            >
                <LinearGradient
                    colors={[palette.primary[500], palette.primary[600]]}
                    className={baseClasses}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <>
                            {icon}
                            <Text className={cn(textBaseClasses, 'text-white')}>
                                {children}
                            </Text>
                            {iconRight}
                        </>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    const variantClasses = {
        primary: 'bg-primary-500',
        secondary: 'bg-secondary-500',
        outline: 'border-2 border-primary-500 bg-transparent',
        ghost: 'bg-transparent',
    };

    const textColorClasses = {
        primary: 'text-white',
        secondary: 'text-white',
        outline: 'text-primary-500',
        ghost: 'text-primary-500',
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.8}
            className={cn(
                baseClasses,
                variantClasses[variant],
                fullWidth && 'flex-1',
                className
            )}
        >
            {loading ? (
                <ActivityIndicator
                    color={variant === 'primary' || variant === 'secondary' ? '#fff' : palette.primary[500]}
                    size="small"
                />
            ) : (
                <>
                    {icon}
                    <Text className={cn(textBaseClasses, textColorClasses[variant])}>
                        {children}
                    </Text>
                    {iconRight}
                </>
            )}
        </TouchableOpacity>
    );
}
