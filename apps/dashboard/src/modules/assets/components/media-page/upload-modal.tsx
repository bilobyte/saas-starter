"use client";

import { useState, useCallback } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, ImageIcon, Link, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatFileSize } from "./utils";

interface UploadModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpload: (files: File[]) => void;
    onUrlSubmit: (url: string) => void;
}

export const UploadModal = ({ open, onOpenChange, onUpload, onUrlSubmit }: UploadModalProps) => {
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [urlValue, setUrlValue] = useState("");
    const [urlPreview, setUrlPreview] = useState<string | null>(null);
    const [urlError, setUrlError] = useState<string | null>(null);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files).filter((f) =>
            f.type.startsWith("image/")
        );
        if (files.length > 0) {
            setSelectedFiles((prev) => [...prev, ...files]);
        }
    }, []);

    const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []).filter((f) =>
            f.type.startsWith("image/")
        );
        if (files.length > 0) {
            setSelectedFiles((prev) => [...prev, ...files]);
        }
        // Reset input so same file can be selected again
        e.target.value = "";
    }, []);

    const removeFile = useCallback((index: number) => {
        setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    }, []);

    const handleUploadSubmit = () => {
        if (selectedFiles.length > 0) {
            onUpload(selectedFiles);
            setSelectedFiles([]);
            onOpenChange(false);
        }
    };

    const handleUrlChange = (value: string) => {
        setUrlValue(value);
        setUrlError(null);
        setUrlPreview(null);

        if (value) {
            // Basic URL validation
            try {
                new URL(value);
                // Show preview for valid URLs
                setUrlPreview(value);
            } catch {
                setUrlError("Ungültige URL");
            }
        }
    };

    const handleUrlSubmit = () => {
        if (urlValue && !urlError) {
            onUrlSubmit(urlValue);
            setUrlValue("");
            setUrlPreview(null);
            onOpenChange(false);
        }
    };

    const resetAndClose = () => {
        setSelectedFiles([]);
        setUrlValue("");
        setUrlPreview(null);
        setUrlError(null);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={resetAndClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Medien hinzufügen</DialogTitle>
                </DialogHeader>

                <Tabs defaultValue="upload" className="w-full">
                    <TabsList className="w-full">
                        <TabsTrigger value="upload" className="flex-1 gap-1.5">
                            <Upload className="size-3.5" />
                            Hochladen
                        </TabsTrigger>
                        <TabsTrigger value="url" className="flex-1 gap-1.5">
                            <Link className="size-3.5" />
                            URL
                        </TabsTrigger>
                    </TabsList>

                    {/* Upload Tab */}
                    <TabsContent value="upload" className="mt-4 space-y-4">
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={cn(
                                "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                                isDragging
                                    ? "border-primary bg-primary/5"
                                    : "border-muted-foreground/25 hover:border-muted-foreground/40"
                            )}
                        >
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleFileInput}
                                className="hidden"
                                id="modal-asset-upload"
                            />
                            <label
                                htmlFor="modal-asset-upload"
                                className="cursor-pointer flex flex-col items-center gap-2"
                            >
                                <div className="size-10 rounded-full bg-muted flex items-center justify-center">
                                    <Upload className="size-4 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">
                                        Dateien hierher ziehen
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        oder klicken zum Auswählen
                                    </p>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    PNG, JPG, GIF bis 10MB
                                </p>
                            </label>
                        </div>

                        {/* Selected files list */}
                        {selectedFiles.length > 0 && (
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">
                                    {selectedFiles.length} Datei{selectedFiles.length > 1 ? "en" : ""} ausgewählt
                                </Label>
                                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                                    {selectedFiles.map((file, index) => (
                                        <div
                                            key={`${file.name}-${index}`}
                                            className="flex items-center gap-2 p-2 rounded-md bg-muted/50 text-sm"
                                        >
                                            <ImageIcon className="size-4 text-muted-foreground shrink-0" />
                                            <span className="truncate flex-1">{file.name}</span>
                                            <span className="text-xs text-muted-foreground shrink-0">
                                                {formatFileSize(file.size)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => removeFile(index)}
                                                className="p-0.5 rounded hover:bg-muted-foreground/20 transition-colors"
                                            >
                                                <X className="size-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <DialogFooter>
                            <Button variant="outline" onClick={resetAndClose}>
                                Abbrechen
                            </Button>
                            <Button
                                onClick={handleUploadSubmit}
                                disabled={selectedFiles.length === 0}
                            >
                                Hochladen
                            </Button>
                        </DialogFooter>
                    </TabsContent>

                    {/* URL Tab */}
                    <TabsContent value="url" className="mt-4 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="image-url">Bild-URL</Label>
                            <Input
                                id="image-url"
                                type="url"
                                placeholder="https://example.com/image.jpg"
                                value={urlValue}
                                onChange={(e) => handleUrlChange(e.target.value)}
                            />
                            {urlError && (
                                <p className="text-xs text-destructive">{urlError}</p>
                            )}
                        </div>

                        {/* URL Preview */}
                        {urlPreview && !urlError && (
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Vorschau</Label>
                                <div className="aspect-video rounded-lg bg-muted overflow-hidden border">
                                    <img
                                        src={urlPreview}
                                        alt="Preview"
                                        className="w-full h-full object-contain"
                                        onError={() => setUrlError("Bild konnte nicht geladen werden")}
                                    />
                                </div>
                            </div>
                        )}

                        <DialogFooter>
                            <Button variant="outline" onClick={resetAndClose}>
                                Abbrechen
                            </Button>
                            <Button
                                onClick={handleUrlSubmit}
                                disabled={!urlValue || !!urlError}
                            >
                                Hinzufügen
                            </Button>
                        </DialogFooter>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
};
