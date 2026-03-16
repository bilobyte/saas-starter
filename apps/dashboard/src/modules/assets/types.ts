/**
 * Represents an asset in the system (image, file, etc.)
 */
export interface Asset {
    id: string;
    /** Storage object path, e.g. "<location_id>/<uuid>__file.jpg" */
    path?: string;
    /** Bucket id/name in Supabase Storage */
    bucket?: string;
    url: string;
    name: string;
    type: "image" | "file";
    mime_type: string;
    size: number; // in bytes
    width?: number;
    height?: number;
    created_at: string;
}

/**
 * Options for opening the asset dialog
 */
export interface AssetDialogOptions {
    /** Filter by asset type */
    type?: "image" | "file";
    /** Dialog title */
    title?: string;
}
