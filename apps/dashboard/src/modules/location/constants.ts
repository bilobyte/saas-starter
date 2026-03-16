import { StatusBadgeProps } from "@/components/common/status-badge";

export const LOCATION_ID_KEY = "starter_last_location_id";

export const LOCATION_STATUS_BADGE_CONFIG: Record<"active" | "inactive", StatusBadgeProps> = {
    active: { label: "Aktiv", color: "green" },
    inactive: { label: "Inaktiv", color: "red" },
};