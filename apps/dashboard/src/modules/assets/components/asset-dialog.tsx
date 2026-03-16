"use client";

import { useState, useCallback, useEffect } from "react";
import {
    Upload,
    ImageIcon,
    Check,
    Search,
    X,
    Loader2,
    Link,
    FileImage,
    Calendar,
    HardDrive,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useAssetDialog } from "../context/asset-dialog-context";
import { Asset } from "../types";
import { ASSETS_BUCKET } from "../constants";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";

// ============================================================
// HELPERS
// ============================================================

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const sanitizeFilename = (filename: string) => {
    return filename.replace(/[^a-zA-Z0-9._-]/g, "_");
};

const randomKey = () => {
    const c = globalThis.crypto as Crypto | undefined;
    if (c?.randomUUID) return c.randomUUID();
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const parseStoredFilename = (stored: string) => {
    const idx = stored.indexOf("__");
    if (idx === -1) return { key: stored, display: stored };
    return { key: stored.slice(0, idx), display: stored.slice(idx + 2) };
};

// ============================================================
// UPLOAD ZONE
// ============================================================

interface UploadZoneProps {
    onFilesSelected: (files: File[]) => void;
    isUploading: boolean;
}

const UploadZone = ({ onFilesSelected, isUploading }: UploadZoneProps) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            const files = Array.from(e.dataTransfer.files).filter((f) =>
                f.type.startsWith("image/")
            );
            if (files.length > 0) {
                onFilesSelected(files);
            }
        },
        [onFilesSelected]
    );

    const handleFileInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = Array.from(e.target.files || []);
            if (files.length > 0) {
                onFilesSelected(files);
            }
            e.target.value = "";
        },
        [onFilesSelected]
    );

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
                "border-2 border-dashed rounded-xl p-8 text-center transition-all h-full flex flex-col items-center justify-center",
                isDragging
                    ? "border-primary bg-primary/5 scale-[1.02]"
                    : "border-muted-foreground/20 hover:border-muted-foreground/40 hover:bg-muted/30",
                isUploading && "pointer-events-none opacity-60"
            )}
        >
            <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileInput}
                className="hidden"
                id="asset-dialog-upload-input"
                disabled={isUploading}
            />
            <label
                htmlFor="asset-dialog-upload-input"
                className="cursor-pointer flex flex-col items-center gap-4"
            >
                <div
                    className={cn(
                        "size-16 rounded-2xl flex items-center justify-center transition-colors",
                        isDragging ? "bg-primary/10" : "bg-muted"
                    )}
                >
                    {isUploading ? (
                        <Loader2 className="size-7 text-primary animate-spin" />
                    ) : (
                        <Upload
                            className={cn(
                                "size-7",
                                isDragging ? "text-primary" : "text-muted-foreground"
                            )}
                        />
                    )}
                </div>
                <div className="space-y-1">
                    <p className="text-base font-medium">
                        {isUploading ? "Wird hochgeladen..." : "Dateien hierher ziehen"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        oder klicken zum Auswählen
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="px-2 py-0.5 rounded-full bg-muted">PNG</span>
                    <span className="px-2 py-0.5 rounded-full bg-muted">JPG</span>
                    <span className="px-2 py-0.5 rounded-full bg-muted">GIF</span>
                    <span className="px-2 py-0.5 rounded-full bg-muted">WEBP</span>
                    <span className="text-muted-foreground/60">bis 10MB</span>
                </div>
            </label>
        </div>
    );
};

// ============================================================
// URL UPLOAD
// ============================================================

interface UrlUploadProps {
    onUrlSubmit: (url: string) => void;
    isUploading: boolean;
}

const UrlUpload = ({ onUrlSubmit, isUploading }: UrlUploadProps) => {
    const [urlValue, setUrlValue] = useState("");
    const [urlPreview, setUrlPreview] = useState<string | null>(null);
    const [urlError, setUrlError] = useState<string | null>(null);

    const handleUrlChange = (value: string) => {
        setUrlValue(value);
        setUrlError(null);
        setUrlPreview(null);

        if (value) {
            try {
                new URL(value);
                setUrlPreview(value);
            } catch {
                setUrlError("Ungültige URL");
            }
        }
    };

    const handleSubmit = () => {
        if (urlValue && !urlError) {
            onUrlSubmit(urlValue);
            setUrlValue("");
            setUrlPreview(null);
        }
    };

    return (
        <div className="h-full flex flex-col">
            {/* URL Input */}
            <div className="space-y-2">
                <Label htmlFor="image-url" className="text-sm font-medium">
                    Bild-URL eingeben
                </Label>
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Link className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                            id="image-url"
                            type="url"
                            placeholder="https://example.com/image.jpg"
                            value={urlValue}
                            onChange={(e) => handleUrlChange(e.target.value)}
                            className="pl-9"
                            disabled={isUploading}
                        />
                    </div>
                    <Button
                        onClick={handleSubmit}
                        disabled={!urlValue || !!urlError || isUploading}
                        className="shrink-0"
                    >
                        {isUploading ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            "Importieren"
                        )}
                    </Button>
                </div>
                {urlError && (
                    <p className="text-xs text-destructive">{urlError}</p>
                )}
            </div>

            {/* URL Preview */}
            <div className="flex-1 mt-4">
                {urlPreview && !urlError ? (
                    <div className="space-y-2 h-full">
                        <Label className="text-xs text-muted-foreground">Vorschau</Label>
                        <div className="rounded-xl bg-muted overflow-hidden border flex items-center justify-center h-[240px]">
                            <img
                                src={urlPreview}
                                alt="Preview"
                                className="max-w-full max-h-full object-contain"
                                onError={() => setUrlError("Bild konnte nicht geladen werden")}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center rounded-xl border border-dashed border-muted-foreground/20 min-h-[200px]">
                        <div className="text-center text-muted-foreground">
                            <ImageIcon className="size-8 mx-auto mb-2 opacity-40" />
                            <p className="text-sm">URL eingeben für Vorschau</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ============================================================
// ASSET GRID ITEM
// ============================================================

interface AssetGridItemProps {
    asset: Asset;
    isSelected: boolean;
    onSelect: (asset: Asset) => void;
}

const AssetGridItem = ({ asset, isSelected, onSelect }: AssetGridItemProps) => {
    return (
        <button
            type="button"
            onClick={() => onSelect(asset)}
            className={cn(
                "group relative aspect-square rounded-xl overflow-hidden border-2 transition-all bg-muted",
                "hover:ring-2 hover:ring-primary/30 hover:ring-offset-2",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                isSelected
                    ? "border-primary ring-2 ring-primary/30 ring-offset-2"
                    : "border-transparent hover:border-primary/50"
            )}
        >
            <img
                src={asset.url}
                alt={asset.name}
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
            />

            {/* Name overlay - always visible */}
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-2">
                <p className="text-xs text-white truncate font-medium">
                    {asset.name}
                </p>
            </div>

            {/* Selection indicator */}
            {isSelected && (
                <div className="absolute top-2 right-2">
                    <div className="size-6 rounded-full bg-primary flex items-center justify-center shadow-lg">
                        <Check className="size-3.5 text-primary-foreground" />
                    </div>
                </div>
            )}
        </button>
    );
};

// ============================================================
// ASSET PREVIEW PANEL
// ============================================================

interface AssetPreviewProps {
    asset: Asset | null;
    onConfirm: () => void;
    onClear: () => void;
}

const AssetPreview = ({ asset, onConfirm, onClear }: AssetPreviewProps) => {
    if (!asset) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <div className="size-16 rounded-xl bg-muted flex items-center justify-center mb-3">
                    <FileImage className="size-6 opacity-40" />
                </div>
                <p className="text-sm font-medium mb-0.5">Kein Bild ausgewählt</p>
                <p className="text-xs text-center text-muted-foreground/70">
                    Wähle ein Bild aus der Bibliothek
                </p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            {/* Preview Image */}
            <div className="relative aspect-square rounded-xl overflow-hidden bg-muted border shrink-0">
                <img
                    src={asset.url}
                    alt={asset.name}
                    className="w-full h-full object-cover"
                />
                <button
                    type="button"
                    onClick={onClear}
                    className="absolute top-2 right-2 size-6 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-colors"
                >
                    <X className="size-3.5 text-white" />
                </button>
            </div>

            {/* Asset Info */}
            <div className="mt-3 space-y-2 flex-1">
                <h4 className="font-medium text-sm truncate" title={asset.name}>
                    {asset.name}
                </h4>

                <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                        <HardDrive className="size-3" />
                        <span>{formatFileSize(asset.size)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Calendar className="size-3" />
                        <span>{formatDate(asset.created_at)}</span>
                    </div>
                </div>
            </div>

            <Button onClick={onConfirm} className="w-full mt-3 shrink-0">
                <Check className="size-4" />
                Auswählen
            </Button>
        </div>
    );
};

// ============================================================
// MAIN DIALOG
// ============================================================

export function AssetDialog() {
    const { state, closeDialog, selectAsset } = useAssetDialog();
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const [tab, setTab] = useState<string>("library");
    const [search, setSearch] = useState("");
    const [assets, setAssets] = useState<Asset[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const supabase = getSupabaseBrowserClient();

    // Load assets when dialog opens
    const loadAssets = useCallback(async () => {
        setError(null);
        setIsLoading(true);
        try {
            const { data, error } = await supabase.storage
                .from(ASSETS_BUCKET)
                .list("", { limit: 200 });

            if (error) throw error;

            const mapped = (data ?? []).map((obj) => {
                const fullPath = obj.name;
                const { display } = parseStoredFilename(obj.name);
                const publicUrl = supabase.storage
                    .from(ASSETS_BUCKET)
                    .getPublicUrl(fullPath).data.publicUrl;

                return {
                    id: fullPath,
                    path: fullPath,
                    bucket: ASSETS_BUCKET,
                    url: publicUrl,
                    name: display,
                    type: "image" as const,
                    mime_type: (obj.metadata as any)?.mimetype ?? "image/*",
                    size: (obj.metadata as any)?.size ?? 0,
                    created_at: obj.created_at ?? new Date().toISOString(),
                } satisfies Asset;
            });

            setAssets(mapped);
            return mapped;
        } catch (e: any) {
            setError(e?.message ?? "Assets konnten nicht geladen werden.");
            setAssets([]);
            return [];
        } finally {
            setIsLoading(false);
        }
    }, [supabase]);

    useEffect(() => {
        if (state.isOpen) {
            loadAssets();
            setSelectedAsset(null);
            setSearch("");
            setTab("library");
        }
    }, [state.isOpen, loadAssets]);

    const filteredAssets = assets.filter((asset) =>
        asset.name.toLowerCase().includes(search.toLowerCase())
    );

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            closeDialog();
            setSelectedAsset(null);
            setTab("library");
            setSearch("");
        }
    };

    const handleSelect = (asset: Asset) => {
        setSelectedAsset(asset);
    };

    const handleConfirm = () => {
        selectAsset(selectedAsset);
        setSelectedAsset(null);
        setTab("library");
        setSearch("");
    };

    const handleClearSelection = () => {
        setSelectedAsset(null);
    };

    const handleUpload = async (files: File[]) => {
        setError(null);
        setIsUploading(true);

        let lastUploadedId: string | null = null;

        try {
            for (const file of files) {
                const storedFilename = `${randomKey()}__${sanitizeFilename(file.name)}`;
                const path = storedFilename;

                const { error } = await supabase.storage
                    .from(ASSETS_BUCKET)
                    .upload(path, file, {
                        contentType: file.type,
                        upsert: false,
                    });

                if (error) {
                    console.error("AssetDialog upload error:", error);
                    throw error;
                }
                lastUploadedId = path;
            }

            const freshAssets = await loadAssets();
            if (lastUploadedId) {
                const newlyUploaded = freshAssets.find((a) => a.id === lastUploadedId);
                if (newlyUploaded) setSelectedAsset(newlyUploaded);
            }

            setTab("library");
        } catch (e: any) {
            setError(e?.message ?? "Upload fehlgeschlagen");
        } finally {
            setIsUploading(false);
        }
    };

    const handleUrlSubmit = async (url: string) => {
        setError(null);
        setIsUploading(true);

        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error("Download fehlgeschlagen");
            const blob = await res.blob();

            const u = new URL(url);
            const last = u.pathname.split("/").filter(Boolean).pop();
            const fallbackExt = blob.type?.split("/")?.[1] || "jpg";
            const filename = last && last.includes(".") ? last : `image.${fallbackExt}`;

            const file = new File([blob], filename, { type: blob.type || "image/jpeg" });
            await handleUpload([file]);
        } catch (e: any) {
            setError(e?.message ?? "URL Import fehlgeschlagen");
            setIsUploading(false);
        }
    };

    const title = state.options.title || "Bild auswählen";

    return (
        <Dialog open={state.isOpen} onOpenChange={handleOpenChange}>
            <Dialog.Content className="max-w-5xl! w-[95vw] max-h-[85vh] h-[650px]">
                <Dialog.Header>
                    <Dialog.Title>{title}</Dialog.Title>
                </Dialog.Header>

                <Dialog.Body className="p-0 flex min-h-">
                    {/* Left Panel - Library/Upload */}
                    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                        <Tabs
                            value={tab}
                            onValueChange={setTab}
                            className="flex flex-col h-full"
                        >
                            <div className="px-4 py-3 shrink-0">
                                <TabsList className="w-full grid grid-cols-3 h-9">
                                    <TabsTrigger value="library" className="gap-1.5 text-xs">
                                        <ImageIcon className="size-4" />
                                        <span className="hidden sm:inline">Bibliothek</span>
                                        {assets.length > 0 && (
                                            <span className="text-muted-foreground">
                                                ({assets.length})
                                            </span>
                                        )}
                                    </TabsTrigger>
                                    <TabsTrigger value="upload" className="gap-1.5 text-xs">
                                        <Upload className="size-4" />
                                        <span className="hidden sm:inline">Hochladen</span>
                                    </TabsTrigger>
                                    <TabsTrigger value="url" className="gap-1.5 text-xs">
                                        <Link className="size-4" />
                                        <span className="hidden sm:inline">URL</span>
                                    </TabsTrigger>
                                </TabsList>
                            </div>

                            {/* Library Tab */}
                            <TabsContent
                                value="library"
                                className="flex-1 flex flex-col mt-0 data-[state=inactive]:hidden overflow-hidden"
                            >
                                {/* Search */}
                                <div className="px-4 py-3 shrink-0">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Bilder durchsuchen..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                {/* Error Message */}
                                {error && (
                                    <div className="mx-4 mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive shrink-0">
                                        {error}
                                    </div>
                                )}

                                {/* Asset Grid */}
                                <div className="flex-1 overflow-y-auto px-4 pb-4">
                                    {isLoading ? (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                            {Array.from({ length: 12 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className="aspect-square rounded-xl bg-muted animate-pulse"
                                                />
                                            ))}
                                        </div>
                                    ) : filteredAssets.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                            <ImageIcon className="size-12 mb-3 opacity-30" />
                                            <p className="text-sm font-medium">
                                                {search
                                                    ? "Keine Ergebnisse"
                                                    : "Noch keine Bilder"}
                                            </p>
                                            <p className="text-xs mt-1">
                                                {search
                                                    ? "Versuche einen anderen Suchbegriff"
                                                    : "Lade dein erstes Bild hoch"}
                                            </p>
                                            {!search && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-4"
                                                    onClick={() => setTab("upload")}
                                                >
                                                    <Upload className="size-4" />
                                                    Bild hochladen
                                                </Button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                            {filteredAssets.map((asset) => (
                                                <AssetGridItem
                                                    key={asset.id}
                                                    asset={asset}
                                                    isSelected={selectedAsset?.id === asset.id}
                                                    onSelect={handleSelect}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* Upload Tab */}
                            <TabsContent
                                value="upload"
                                className="flex-1 p-4 mt-0 data-[state=inactive]:hidden"
                            >
                                <UploadZone
                                    onFilesSelected={handleUpload}
                                    isUploading={isUploading}
                                />
                            </TabsContent>

                            {/* URL Tab */}
                            <TabsContent
                                value="url"
                                className="flex-1 p-4 mt-0 overflow-y-auto data-[state=inactive]:hidden"
                            >
                                <UrlUpload
                                    onUrlSubmit={handleUrlSubmit}
                                    isUploading={isUploading}
                                />
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Right Panel - Preview */}
                    <div className="w-64 shrink-0 p-4 bg-muted/30 border-l hidden sm:flex flex-col overflow-y-auto">
                        <AssetPreview
                            asset={selectedAsset}
                            onConfirm={handleConfirm}
                            onClear={handleClearSelection}
                        />
                    </div>
                </Dialog.Body>

                {/* Mobile: Bottom action bar when asset is selected */}
                {selectedAsset && (
                    <Dialog.Footer className="sm:hidden flex-row justify-start gap-3">
                        <div className="size-12 rounded-lg overflow-hidden bg-muted shrink-0">
                            <img
                                src={selectedAsset.url}
                                alt={selectedAsset.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{selectedAsset.name}</p>
                            <p className="text-xs text-muted-foreground">{formatFileSize(selectedAsset.size)}</p>
                        </div>
                        <Button onClick={handleConfirm} size="sm">
                            Auswählen
                        </Button>
                    </Dialog.Footer>
                )}
            </Dialog.Content>
        </Dialog>
    );
}
