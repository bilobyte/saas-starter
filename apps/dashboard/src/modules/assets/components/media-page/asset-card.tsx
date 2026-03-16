"use client";

import { Asset } from "@/modules/assets";
import { AssetActions } from "./asset-actions";
import { formatFileSize } from "./utils";

interface AssetCardProps {
    asset: Asset;
    onEdit?: (asset: Asset) => void;
    onDelete?: (id: string) => void;
}

export const AssetCard = ({ asset, onEdit, onDelete }: AssetCardProps) => {
    return (
        <div className="relative rounded-lg border bg-card overflow-hidden">
            <div className="aspect-square bg-muted">
                <img
                    src={asset.url}
                    alt={asset.name}
                    className="w-full h-full object-cover"
                />
            </div>
            <div className="p-3 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    {onEdit ? (
                        <button
                            type="button"
                            onClick={() => onEdit(asset)}
                            className="text-sm font-medium truncate block max-w-full text-left hover:underline cursor-pointer"
                            title={asset.name}
                        >
                            {asset.name}
                        </button>
                    ) : (
                        <span
                            className="text-sm font-medium truncate block max-w-full text-left"
                            title={asset.name}
                        >
                            {asset.name}
                        </span>
                    )}
                    <p className="text-xs text-muted-foreground">
                        {formatFileSize(asset.size)}
                    </p>
                </div>
                <AssetActions
                    onEdit={onEdit ? () => onEdit(asset) : undefined}
                    onDelete={onDelete ? () => onDelete(asset.id) : undefined}
                />
            </div>
        </div>
    );
};
