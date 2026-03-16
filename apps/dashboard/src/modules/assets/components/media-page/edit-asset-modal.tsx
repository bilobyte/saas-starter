"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog__deprecated";
import { Asset } from "@/modules/assets";
import { formatFileSize, formatDate, splitFileName, joinFileName } from "./utils";

interface EditAssetModalProps {
    asset: Asset | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (id: string, name: string) => void;
}

export const EditAssetModal = ({ asset, open, onOpenChange, onSave }: EditAssetModalProps) => {
    const [name, setName] = useState("");
    const [extension, setExtension] = useState("");

    // Sync name when asset changes or modal opens
    useEffect(() => {
        if (open && asset) {
            const { name: baseName, extension: ext } = splitFileName(asset.name);
            setName(baseName);
            setExtension(ext);
        }
    }, [open, asset]);

    const handleOpenChange = (isOpen: boolean) => {
        onOpenChange(isOpen);
    };

    const handleSave = () => {
        if (asset && name.trim()) {
            const fullName = joinFileName(name.trim(), extension);
            onSave(asset.id, fullName);
            onOpenChange(false);
        }
    };

    if (!asset) return null;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Datei bearbeiten</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Preview */}
                    <div className="aspect-video rounded-lg bg-muted overflow-hidden border">
                        <img
                            src={asset.url}
                            alt={asset.name}
                            className="w-full h-full object-contain"
                        />
                    </div>

                    {/* Name input */}
                    <div className="space-y-2">
                        <Label htmlFor="asset-name">Name</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                id="asset-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Dateiname"
                                className="flex-1"
                            />
                            {extension && (
                                <span className="text-sm text-muted-foreground shrink-0">.{extension}</span>
                            )}
                        </div>
                    </div>

                    {/* Info */}
                    <div className="text-xs text-muted-foreground space-y-1">
                        <p>Größe: {formatFileSize(asset.size)}</p>
                        <p>Erstellt: {formatDate(asset.created_at)}</p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Abbrechen
                    </Button>
                    <Button onClick={handleSave} disabled={!name.trim()}>
                        Speichern
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
