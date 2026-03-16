"use client";

import { Check, X, Plus } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { useTags } from "../hooks/queries";
import { AdminTag } from "@starter/types";

interface TagsSelectProps {
    value?: string[];
    onChange: (tagIds: string[]) => void;
    tags?: AdminTag[];
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export function TagsSelect({
    value = [],
    onChange,
    tags: externalTags,
    placeholder = "Tags wählen",
    disabled = false,
    className,
}: TagsSelectProps) {
    // Use external tags if provided, otherwise fetch them
    const { data: fetchedTags = [] } = useTags();
    const tags = externalTags ?? fetchedTags;

    const handleRemove = (tagId: string, e: React.MouseEvent | React.KeyboardEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onChange(value.filter((v) => v !== tagId));
    };

    const handleToggle = (tagId: string) => {
        if (value.includes(tagId)) {
            onChange(value.filter((v) => v !== tagId));
        } else {
            onChange([...value, tagId]);
        }
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    disabled={disabled}
                    className={cn(
                        "flex min-h-9 w-full rounded-md border border-input bg-transparent pl-3 pr-9 py-1.5 text-xs items-center gap-1.5 flex-wrap text-left relative",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        className
                    )}
                >
                    {value.length > 0 ? (
                        value.map((tagId) => {
                            const tag = tags.find((t) => t.id === tagId);
                            if (!tag) return null;
                            return (
                                <Badge
                                    variant="secondary"
                                    key={tagId}
                                    className="pr-1"
                                >
                                    {tag.name}
                                    <span
                                        role="button"
                                        tabIndex={0}
                                        onClick={(e) => handleRemove(tagId, e)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                handleRemove(tagId, e);
                                            }
                                        }}
                                        className="rounded-full p-0.5 hover:bg-muted-foreground/20 transition-colors cursor-pointer"
                                    >
                                        <X className="size-3" />
                                        <span className="sr-only">Remove {tag.name}</span>
                                    </span>
                                </Badge>
                            );
                        })
                    ) : (
                        <span className="text-muted-foreground">{placeholder}</span>
                    )}
                    <Plus className="size-4 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                className="p-0"
                style={{ width: "var(--radix-popover-trigger-width)" }}
                align="start"
                sideOffset={4}
            >
                <Command>
                    <CommandInput placeholder="Tag suchen..." />
                    <CommandList>
                        <CommandEmpty>Kein Tag gefunden.</CommandEmpty>
                        <CommandGroup>
                            {tags.map((tag) => (
                                <CommandItem
                                    value={tag.name}
                                    key={tag.id}
                                    onSelect={() => handleToggle(tag.id)}
                                    className="cursor-pointer"
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 size-4",
                                            value.includes(tag.id) ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {tag.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
