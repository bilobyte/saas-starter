interface DetailRowProps {
    label: string;
    value: React.ReactNode;
}

export function DetailRow({ label, value }: DetailRowProps) {
    return (
        <div className="grid grid-cols-3 gap-3 border-b py-2 last:border-b-0">
            <p className="col-span-1 text-xs text-muted-foreground">{label}</p>
            <div className="col-span-2 text-sm">{value}</div>
        </div>
    );
}
