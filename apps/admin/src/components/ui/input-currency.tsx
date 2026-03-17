"use client";

import * as React from "react";
import CurrencyInputPrimitive, { CurrencyInputProps as CurrencyInputPrimitiveProps } from "react-currency-input-field";
import { cn } from "@/lib/utils";

export type CurrencyInputProps = Omit<CurrencyInputPrimitiveProps, "onChange"> & {
    icon?: React.ReactNode;
    onChange?: (value: string | React.ChangeEvent<HTMLInputElement>) => void;
};

const InputCurrency = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
    ({ className, icon, value, onChange, onBlur, ...props }, ref) => {
        const EuroIcon = <span className="text-muted-foreground font-semibold text-xs">€</span>;

        const handleValueChange = (value: string | undefined) => {
            if (onChange) {
                onChange(value || "");
            }
        };

        const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
            if (value) {
                const num = parseFloat((value.toString()).replace(',', '.'));
                if (!isNaN(num)) {
                    const formatted = num.toFixed(2).replace('.', ',');
                    if (onChange && formatted !== value) {
                        onChange(formatted);
                    }
                }
            }
            if (onBlur) {
                onBlur(e);
            }
        };

        return (
            <div className="relative w-full">
                <CurrencyInputPrimitive
                    ref={ref}
                    className={cn(
                        "bg-background border-input focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-7 rounded-md border px-2 py-0.5 text-sm transition-colors focus-visible:ring-2 aria-invalid:ring-2 md:text-xs/relaxed placeholder:text-muted-foreground w-full min-w-0 outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 pr-7",
                        className
                    )}
                    decimalsLimit={2}
                    decimalSeparator=","
                    groupSeparator="."
                    allowNegativeValue={false}
                    value={value as string}
                    onValueChange={handleValueChange}
                    onBlur={handleBlur}
                    {...props}
                />
                <div className="absolute inset-y-0 right-2 flex items-center text-muted-foreground pointer-events-none">
                    {icon || EuroIcon}
                </div>
            </div>
        );
    }
);
InputCurrency.displayName = "InputCurrency";

export { InputCurrency };