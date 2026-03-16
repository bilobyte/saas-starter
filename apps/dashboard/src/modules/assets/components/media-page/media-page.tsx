"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { PageHeaderDeprecated } from "@/components/layout/page-header_deprecated";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, LayoutGrid, List, UploadIcon, ImageIcon, Building2, MapPin } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Asset } from "../../types";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { ASSETS_BUCKET, LOCATION_ASSETS_BUCKET } from "../../constants";
import {
    AssetCard,
    AssetListItem,
    AssetGridSkeleton,
    AssetListSkeleton,
    EditAssetModal,
    UploadModal,
    formatFileSize,
} from "./index";
import { cn } from "@/lib/utils";

// ============================================================
// Types
// ============================================================

export interface MediaPageProps {
    scope: "org" | "location";
    locationId?: string;
}

type ViewMode = "grid" | "list";
type AssetScope = "location" | "org";

const VIEW_MODE_STORAGE_KEY = "starter.admin.settings.assets.viewMode";

const getInitialViewMode = (): ViewMode => {
    if (typeof window === "undefined") return "grid";
    try {
        const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
        if (saved === "grid" || saved === "list") return saved;
    } catch {
        // ignore
    }
    return "grid";
};

// ============================================================
// Helpers
// ============================================================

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
// MediaPage
// ============================================================

export function MediaPage({ scope, locationId }: MediaPageProps) {
    const supabaseRef = useRef(getSupabaseBrowserClient());
    const supabase = supabaseRef.current;

    // Which tab is active — only relevant when scope === "location"
    const [activeTab, setActiveTab] = useState<AssetScope>("location");
    const [search, setSearch] = useState("");
    const [assets, setAssets] = useState<Asset[]>([]);
    const [isLoadingAssets, setIsLoadingAssets] = useState(true);
    const [isHydrated, setIsHydrated] = useState(false);
    const [assetsError, setAssetsError] = useState<string | null>(null);
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
    const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

    // Determine which bucket/prefix to use based on scope + active tab
    const { bucket, prefix } = useMemo(() => {
        if (scope === "org") {
            return { bucket: ASSETS_BUCKET, prefix: "" };
        }
        // scope === "location"
        if (activeTab === "org") {
            return { bucket: ASSETS_BUCKET, prefix: "" };
        }
        return { bucket: LOCATION_ASSETS_BUCKET, prefix: locationId ?? "" };
    }, [scope, activeTab, locationId]);

    // Can user modify assets in the current view?
    const canWrite = scope === "org" || activeTab === "location";

    // Persist view mode
    useEffect(() => {
        try {
            localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
        } catch {
            // ignore
        }
    }, [viewMode]);

    useEffect(() => {
        setIsHydrated(true);
    }, []);

    // ─── Data loading ───────────────────────────────────────────

    const loadAssets = useCallback(async () => {
        setAssetsError(null);
        setIsLoadingAssets(true);
        try {
            const { data, error } = await supabase.storage
                .from(bucket)
                .list(prefix, { limit: 200 });

            if (error) throw error;

            const mapped = await Promise.all(
                (data ?? []).map(async (obj) => {
                    const fullPath = prefix ? `${prefix}/${obj.name}` : obj.name;
                    const { display } = parseStoredFilename(obj.name);

                    const publicUrl = supabase.storage
                        .from(bucket)
                        .getPublicUrl(fullPath).data.publicUrl;

                    return {
                        id: fullPath,
                        path: fullPath,
                        bucket,
                        url: publicUrl,
                        name: display,
                        type: "image" as const,
                        mime_type: (obj.metadata as any)?.mimetype ?? "image/*",
                        size: (obj.metadata as any)?.size ?? 0,
                        created_at: obj.created_at ?? new Date().toISOString(),
                    } satisfies Asset;
                })
            );

            setAssets(mapped.filter(Boolean) as Asset[]);
        } catch (e: any) {
            console.error("Load assets error:", e);
            setAssetsError(e?.message ?? "Assets konnten nicht geladen werden.");
            setAssets([]);
        } finally {
            setIsLoadingAssets(false);
        }
    }, [bucket, prefix]);

    // Reload when bucket/prefix changes (tab switch or initial mount)
    useEffect(() => {
        let cancelled = false;
        loadAssets().catch(() => {
            if (!cancelled) { /* error already set in state */ }
        });
        return () => { cancelled = true; };
    }, [loadAssets]);

    const filteredAssets = assets.filter((asset) =>
        asset.name.toLowerCase().includes(search.toLowerCase())
    );

    // ─── Handlers (only used when canWrite) ─────────────────────

    const handleEdit = (asset: Asset) => {
        setEditingAsset(asset);
    };

    const handleSaveEdit = async (id: string, newDisplayName: string) => {
        const current = assets.find((a) => a.id === id);
        if (!current?.path) return;

        const storedFilename = current.path.split("/").pop() ?? "";
        const { key } = parseStoredFilename(storedFilename);
        const nextStoredFilename = `${key}__${sanitizeFilename(newDisplayName)}`;
        const nextPath = prefix
            ? `${prefix}/${nextStoredFilename}`
            : nextStoredFilename;

        setAssetsError(null);
        const { error } = await supabase.storage
            .from(bucket)
            .move(current.path, nextPath);

        if (error) {
            setAssetsError(error.message);
            return;
        }

        await loadAssets();
    };

    const handleDelete = async (id: string) => {
        const current = assets.find((a) => a.id === id);
        if (!current?.path) return;

        setAssetsError(null);
        const { error } = await supabase.storage
            .from(bucket)
            .remove([current.path]);

        if (error) {
            setAssetsError(error.message);
            return;
        }

        await loadAssets();
    };

    const handleUpload = async (files: File[]) => {
        setAssetsError(null);

        for (const file of files) {
            const storedFilename = `${randomKey()}__${sanitizeFilename(file.name)}`;
            const path = prefix
                ? `${prefix}/${storedFilename}`
                : storedFilename;

            const { error } = await supabase.storage
                .from(bucket)
                .upload(path, file, {
                    contentType: file.type,
                    upsert: false,
                });

            if (error) {
                console.error("Upload error:", error);
                setAssetsError(error.message);
                break;
            }
        }

        await loadAssets();
    };

    const handleUrlSubmit = (url: string) => {
        (async () => {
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
                setAssetsError(e?.message ?? "URL Import fehlgeschlagen");
            }
        })();
    };

    // ─── Render ─────────────────────────────────────────────────

    const totalSize = assets.reduce((sum, a) => sum + a.size, 0);

    return (
        <PageContainer>
            <PageHeader
                actions={
                    <>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input
                                placeholder="Suchen..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <ToggleGroup
                            type="single"
                            value={viewMode}
                            onValueChange={(value) => value && setViewMode(value as ViewMode)}
                            className="bg-muted p-0.5 rounded-md"
                        >
                            <ToggleGroupItem
                                value="grid"
                                aria-label="Rasteransicht"
                                className="size-8 p-0 data-[state=on]:bg-background!"
                            >
                                <LayoutGrid className="size-4" />
                            </ToggleGroupItem>
                            <ToggleGroupItem
                                value="list"
                                aria-label="Listenansicht"
                                className="size-8 p-0 data-[state=on]:bg-background!"
                            >
                                <List className="size-4" />
                            </ToggleGroupItem>
                        </ToggleGroup>
                        <Button disabled={!canWrite} onClick={() => {
                            if (!canWrite) return;
                            setUploadModalOpen(true)
                        }}>
                            <UploadIcon className="size-4" />
                            Hochladen
                        </Button>

                    </>
                }
            >
                <PageTitle>Medien</PageTitle>
                <PageDescription>
                    {`${assets.length} Dateien · ${formatFileSize(totalSize)} gesamt`}
                </PageDescription>
            </PageHeader>

            {/* Scope Tabs — only in location context */}
            {scope === "location" && (
                <Tabs value={activeTab} onValueChange={(v) => {
                    setActiveTab(v as AssetScope);
                    setSearch("");
                }}>
                    <TabsList>
                        <TabsTrigger value="location">
                            <MapPin className="size-4 mr-1" />
                            Standort
                        </TabsTrigger>
                        <TabsTrigger value="org">
                            <Building2 className="size-4 mr-1" />
                            Organisation
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            )}

            {/* Library Section */}
            <Card>
                <CardContent>
                    {assetsError && (
                        <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                            {assetsError}
                        </div>
                    )}

                    {isLoadingAssets ? (
                        isHydrated ? (
                            viewMode === "grid" ? (
                                <AssetGridSkeleton />
                            ) : (
                                <AssetListSkeleton />
                            )
                        ) : (
                            <div className="py-8">
                                <Skeleton className="h-32 w-full" />
                            </div>
                        )
                    ) : filteredAssets.length > 0 ? (
                        viewMode === "grid" ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {filteredAssets.map((asset) => (
                                    <AssetCard
                                        key={asset.id}
                                        asset={asset}
                                        onEdit={canWrite ? handleEdit : undefined}
                                        onDelete={canWrite ? handleDelete : undefined}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div>
                                {filteredAssets.map((asset) => (
                                    <AssetListItem
                                        key={asset.id}
                                        asset={asset}
                                        onEdit={canWrite ? handleEdit : undefined}
                                        onDelete={canWrite ? handleDelete : undefined}
                                    />
                                ))}
                            </div>
                        )
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                            <ImageIcon className="size-10 mb-3 opacity-40" />
                            <p className="text-sm">
                                {search ? "Keine Ergebnisse gefunden" : "Noch keine Medien vorhanden"}
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Upload Modal — only when canWrite */}
            {canWrite && (
                <UploadModal
                    open={uploadModalOpen}
                    onOpenChange={setUploadModalOpen}
                    onUpload={handleUpload}
                    onUrlSubmit={handleUrlSubmit}
                />
            )}

            {/* Edit Modal — only when canWrite */}
            {canWrite && (
                <EditAssetModal
                    asset={editingAsset}
                    open={!!editingAsset}
                    onOpenChange={(open) => !open && setEditingAsset(null)}
                    onSave={handleSaveEdit}
                />
            )}
        </PageContainer>
    );
}
