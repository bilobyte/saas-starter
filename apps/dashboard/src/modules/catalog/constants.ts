import { CategoryKind, CategoryVisibility, ProductStatus } from "@starter/types";
import { UtensilsCrossed, Salad, GlassWater, IceCream, LucideIcon } from "lucide-react";
import { StatusBadgeProps } from "@/components/common/status-badge";

export const CATEGORY_KINDS: { value: CategoryKind; label: string; icon: LucideIcon }[] = [
    { value: "main", label: "Hauptgerichte", icon: UtensilsCrossed },
    { value: "side", label: "Beilagen", icon: Salad },
    { value: "drink", label: "Getränke", icon: GlassWater },
    { value: "dessert", label: "Desserts", icon: IceCream },
];

export const CATEGORY_STATUS_BADGE_CONFIG: Record<CategoryVisibility, StatusBadgeProps> = {
    visible: { label: "Sichtbar", color: "green" },
    hidden: { label: "Versteckt", color: "yellow" },
}

export const PRODUCT_STATUS_BADGE_CONFIG: Record<ProductStatus, StatusBadgeProps> = {
    draft: { label: "Entwurf", color: "yellow" },
    published: { label: "Veröffentlicht", color: "green" },
    proposed: { label: "Vorgeschlagen", color: "yellow" },
    rejected: { label: "Abgelehnt", color: "red" },
}

export const IS_ACTIVE_BADGE_CONFIG: Record<"true" | "false", StatusBadgeProps> = {
    true: { label: "Aktiv", color: "green" },
    false: { label: "Inaktiv", color: "red" },
};
