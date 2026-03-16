"use client";

import { Asset } from "@/modules/assets";
import { AssetActions } from "./asset-actions";
import { formatFileSize, formatDate } from "./utils";

interface AssetListItemProps {
    asset: Asset;
    onEdit?: (asset: Asset) => void;
    onDelete?: (id: string) => void;
}

export const AssetListItem = ({ asset, onEdit, onDelete }: AssetListItemProps) => {
    return (
        <div className="flex items-center gap-4 py-3 border-b last:border-b-0">
            <div className="size-14 rounded-md overflow-hidden shrink-0 bg-muted">
                <img
                    src={asset.url}
                    alt={asset.name}
                    className="w-full h-full object-cover"
                />
            </div>
            <div className="flex-1 min-w-0">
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
            </div>
            <div className="text-xs text-muted-foreground hidden sm:block">
                {formatFileSize(asset.size)}
            </div>
            <div className="text-xs text-muted-foreground hidden md:block w-24">
                {formatDate(asset.created_at)}
            </div>
            <AssetActions
                onEdit={onEdit ? () => onEdit(asset) : undefined}
                onDelete={onDelete ? () => onDelete(asset.id) : undefined}
            />
        </div>
    );
};
