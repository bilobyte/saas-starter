import { cn } from "@/lib/utils";

interface HtmlViewerProps {
    content: string;
    className?: string;
}

export function HtmlViewer({ content, className }: HtmlViewerProps) {
    if (!content) return null;

    return (
        <div
            className={cn(
                "prose prose-sm max-w-none text-muted-foreground",
                // Reset some prose styles to match our design system
                "prose-p:my-1 prose-ul:my-1 prose-ul:ml-4 prose-ul:list-disc prose-li:my-0.5",
                "first:prose-p:mt-0 last:prose-p:mb-0",
                className
            )}
            dangerouslySetInnerHTML={{ __html: content }}
        />
    );
}
