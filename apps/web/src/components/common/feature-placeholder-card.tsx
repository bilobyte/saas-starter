import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type FeaturePlaceholderCardProps = {
    title: string;
    description: string;
    notes?: string[];
    primaryAction?: {
        label: string;
        href: string;
    };
};

export function FeaturePlaceholderCard({
    title,
    description,
    notes,
    primaryAction,
}: FeaturePlaceholderCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {notes && notes.length > 0 && (
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                        {notes.map((note) => (
                            <li key={note}>{note}</li>
                        ))}
                    </ul>
                )}

                {primaryAction && (
                    <Link
                        href={primaryAction.href}
                        className="inline-flex text-sm font-medium text-primary hover:underline"
                    >
                        {primaryAction.label}
                    </Link>
                )}
            </CardContent>
        </Card>
    );
}
