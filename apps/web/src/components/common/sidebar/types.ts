export type SidebarSubItem = {
    href: string;
    label: string;
    icon?: React.ComponentType<{ className?: string }>;
}

export type SidebarLinkProps = {
    href: string;
    label: string;
    icon?: React.ComponentType<{ className?: string }>;
    exact?: boolean;
    subItems?: SidebarSubItem[];
}

export type SidebarGroupType = {
    label: string;
    items: SidebarLinkProps[];
}