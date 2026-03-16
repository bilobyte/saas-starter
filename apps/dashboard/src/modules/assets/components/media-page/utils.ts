export const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
};

export const splitFileName = (filename: string): { name: string; extension: string } => {
    const lastDot = filename.lastIndexOf(".");
    if (lastDot === -1 || lastDot === 0) {
        return { name: filename, extension: "" };
    }
    return {
        name: filename.slice(0, lastDot),
        extension: filename.slice(lastDot + 1),
    };
};

export const joinFileName = (name: string, extension: string): string => {
    if (!extension) return name;
    return `${name}.${extension}`;
};
