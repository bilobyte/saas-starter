"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useCategories } from "../hooks/queries";
import { AdminCategory } from "@starter/types";

interface CategorySelectProps {
    value?: string | null;
    onChange: (categoryId: string) => void;
    categories?: AdminCategory[];
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export function CategorySelect({
    value,
    onChange,
    categories: externalCategories,
    placeholder = "Kategorie wählen",
    disabled = false,
    className,
}: CategorySelectProps) {
    const [open, setOpen] = useState(false);

    // Use external categories if provided, otherwise fetch them
    const { data: fetchedCategories = [] } = useCategories();
    const categories = externalCategories ?? fetchedCategories;
    const selectedCategory = categories.find((c) => c.id === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    disabled={disabled}
                    className={cn(
                        "flex min-h-9 w-full rounded-md border border-input bg-transparent pl-3 pr-9 py-1.5 text-xs items-center gap-1.5 text-left relative",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        className
                    )}
                >
                    {selectedCategory ? (
                        <span>{selectedCategory.name}</span>
                    ) : (
                        <span className="text-muted-foreground">{placeholder}</span>
                    )}
                    <ChevronDown className="size-4 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                className="p-0"
                style={{ width: "var(--radix-popover-trigger-width)" }}
                align="start"
                sideOffset={4}
            >
                <Command>
                    <CommandInput placeholder="Kategorie suchen..." />
                    <CommandList>
                        <CommandEmpty>Keine Kategorie gefunden.</CommandEmpty>
                        <CommandGroup>
                            {categories.map((category) => (
                                <CommandItem
                                    value={category.name}
                                    key={category.id}
                                    onSelect={() => {
                                        onChange(category.id);
                                        setOpen(false);
                                    }}
                                    className="cursor-pointer"
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 size-4",
                                            category.id === value ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {category.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
