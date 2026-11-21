"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import {
    type Column,
    columnVisibilityFeature,
    createSortedRowModel,
    flexRender,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortFns,
    tableFeatures,
    useTable,
    type ColumnDef,
    type OnChangeFn,
    type PaginationState,
    type RowData,
    type RowSelectionState,
    type SortingState,
    type ColumnVisibilityState,
} from "@tanstack/react-table";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputSearch } from "@/components/ui/input-search";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const dataTableFeatures = tableFeatures({
    columnVisibilityFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    sortFns,
});

type DataTableFeatures = typeof dataTableFeatures;

type DataTablePagination = {
    pageIndex: number;
    pageSize: number;
    pageCount: number;
    total?: number;
    onPaginationChange: OnChangeFn<PaginationState>;
};

type DataTableSearch<TData> = {
    placeholder?: string;
    value?: string;
    onChange?: (value: string) => void;
    filterFn?: (row: TData, query: string) => boolean;
    className?: string;
};

type MaybeFn<TData, TValue> = TValue | ((row: TData) => TValue);

type DataTableRowAction<TData> = {
    id: string;
    label: ReactNode;
    icon?: MaybeFn<TData, ReactNode>;
    shortcut?: MaybeFn<TData, ReactNode>;
    variant?: MaybeFn<TData, "default" | "destructive">;
    disabled?: MaybeFn<TData, boolean>;
    hidden?: MaybeFn<TData, boolean>;
    onSelect: (row: TData) => void;
    separatorBefore?: MaybeFn<TData, boolean>;
    separatorAfter?: MaybeFn<TData, boolean>;
};

type DataTableRowActions<TData> = {
    header?: ReactNode;
    align?: "start" | "center" | "end";
    items?: DataTableRowAction<TData>[] | ((row: TData) => DataTableRowAction<TData>[]);
    renderTrigger?: (row: TData) => ReactNode;
    // Full override for action cell behavior/markup
    renderCell?: (row: TData) => ReactNode;
};

type DataTableColumnSelector = {
    label?: ReactNode;
    triggerLabel?: ReactNode;
    include?: string[];
    exclude?: string[];
    storageKey?: string;
};

type DataTableRowSelection<TData> = {
    state?: RowSelectionState;
    onChange?: OnChangeFn<RowSelectionState>;
    getRowId?: (row: TData, index: number) => string;
    onSelectedRowsChange?: (rows: TData[]) => void;
    header?: ReactNode;
    showSelectedCount?: boolean;
};

type DataTableSorting = {
    state?: SortingState;
    onChange?: OnChangeFn<SortingState>;
    manual?: boolean;
};

type DataTableProps<TData extends RowData> = {
    data: TData[];
    columns: ColumnDef<DataTableFeatures, TData>[];

    isLoading?: boolean;
    isError?: boolean;
    onRetry?: () => void;

    loadingRowCount?: number;
    emptyMessage?: string;
    errorMessage?: string;

    search?: DataTableSearch<TData>;
    pagination?: DataTablePagination;
    rowActions?: DataTableRowActions<TData>;
    columnSelector?: boolean | DataTableColumnSelector;
    rowSelection?: boolean | DataTableRowSelection<TData>;
    sorting?: boolean | DataTableSorting;

    toolbar?: ReactNode;
    onRowClick?: (row: TData) => void;
    getRowClassName?: (row: TData) => string | undefined;
};

function defaultFilterFn<TData>(row: TData, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;

    return Object.values(row as Record<string, unknown>).some((value) => {
        if (value == null) return false;
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
            return String(value).toLowerCase().includes(q);
        }
        return false;
    });
}

function resolveMaybeFn<TData, TValue>(value: MaybeFn<TData, TValue> | undefined, row: TData): TValue | undefined {
    if (typeof value === "function") {
        return (value as (row: TData) => TValue)(row);
    }
    return value;
}

function getColumnLabel<TData extends RowData>(column: Column<DataTableFeatures, TData>): string {
    const header = column.columnDef.header;
    if (typeof header === "string") return header;
    if ("accessorKey" in column.columnDef && typeof column.columnDef.accessorKey === "string") {
        return column.columnDef.accessorKey;
    }
    return column.id;
}

export function DataTable<TData extends RowData>({
    data,
    columns,
    isLoading = false,
    isError = false,
    onRetry,
    loadingRowCount = 6,
    emptyMessage = "Keine Daten vorhanden",
    errorMessage = "Daten konnten nicht geladen werden.",
    search,
    pagination,
    rowActions,
    columnSelector,
    rowSelection,
    sorting,
    toolbar,
    onRowClick,
    getRowClassName,
}: DataTableProps<TData>) {
    const [internalQuery, setInternalQuery] = useState("");
    const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
    const [internalRowSelection, setInternalRowSelection] = useState<RowSelectionState>({});
    const [internalSorting, setInternalSorting] = useState<SortingState>([]);
    const selectorConfig = typeof columnSelector === "object" ? columnSelector : undefined;
    const columnVisibilityStorageKey = selectorConfig?.storageKey;
    const [isColumnVisibilityReady, setIsColumnVisibilityReady] = useState(
        () => !Boolean(columnVisibilityStorageKey)
    );
    const searchValue = search?.value ?? internalQuery;
    const setSearchValue = search?.onChange ?? setInternalQuery;
    const rowSelectionConfig = typeof rowSelection === "object" ? rowSelection : undefined;
    const sortingConfig = typeof sorting === "object" ? sorting : undefined;
    const hasSorting = Boolean(sorting);
    const hasRowSelection = Boolean(rowSelection);
    const resolvedRowSelection = rowSelectionConfig?.state ?? internalRowSelection;
    const resolvedSorting = sortingConfig?.state ?? internalSorting;

    const filteredData = useMemo(() => {
        if (!search) return data;
        const fn = search.filterFn ?? defaultFilterFn<TData>;
        return data.filter((row) => fn(row, searchValue));
    }, [data, search, searchValue]);

    const tableColumns = useMemo<ColumnDef<DataTableFeatures, TData>[]>(() => {
        const nextColumns: ColumnDef<DataTableFeatures, TData>[] = [...columns];

        if (hasRowSelection) {
            const selectionColumn: ColumnDef<DataTableFeatures, TData> = {
                id: "__select",
                enableHiding: false,
                header: ({ table }) => (
                    <div className="flex items-center justify-start" onClick={(event) => event.stopPropagation()}>
                        <Checkbox
                            checked={
                                table.getIsAllPageRowsSelected()
                                    ? true
                                    : table.getIsSomePageRowsSelected()
                                        ? "indeterminate"
                                        : false
                            }
                            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(Boolean(checked))}
                            aria-label="Alle Zeilen auswählen"
                        />
                    </div>
                ),
                cell: ({ row }) => (
                    <div className="flex items-center justify-start" onClick={(event) => event.stopPropagation()}>
                        <Checkbox
                            checked={row.getIsSelected()}
                            onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
                            aria-label="Zeile auswählen"
                        />
                    </div>
                ),
            };
            nextColumns.unshift(selectionColumn);
        }

        if (!rowActions) return nextColumns;

        const actionsColumn: ColumnDef<DataTableFeatures, TData> = {
            id: "__actions",
            header: () => rowActions.header ?? null,
            enableHiding: false,
            cell: ({ row }) => {
                const rowData = row.original;

                if (rowActions.renderCell) {
                    return (
                        <div
                            onClick={(event) => event.stopPropagation()}
                            className="flex justify-end"
                        >
                            {rowActions.renderCell(rowData)}
                        </div>
                    );
                }

                const actionListRaw = rowActions.items
                    ? typeof rowActions.items === "function"
                        ? rowActions.items(rowData)
                        : rowActions.items
                    : [];

                const actionList = actionListRaw.filter((action) => !resolveMaybeFn(action.hidden, rowData));

                if (actionList.length === 0) return null;

                return (
                    <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                {rowActions.renderTrigger ? (
                                    <span>{rowActions.renderTrigger(rowData)}</span>
                                ) : (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-7"
                                        onClick={(event) => event.stopPropagation()}
                                    >
                                        <MoreHorizontal className="size-4" />
                                        <span className="sr-only">Aktionen öffnen</span>
                                    </Button>
                                )}
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align={rowActions.align ?? "end"}
                                onClick={(event) => event.stopPropagation()}
                            >
                                {actionList.map((action) => {
                                    const icon = resolveMaybeFn(action.icon, rowData);
                                    const shortcut = resolveMaybeFn(action.shortcut, rowData);
                                    const variant = resolveMaybeFn(action.variant, rowData) ?? "default";
                                    const disabled = resolveMaybeFn(action.disabled, rowData) ?? false;
                                    const separatorBefore = resolveMaybeFn(action.separatorBefore, rowData);
                                    const separatorAfter = resolveMaybeFn(action.separatorAfter, rowData);

                                    return (
                                        <div key={action.id}>
                                            {separatorBefore && <DropdownMenuSeparator />}
                                            <DropdownMenuItem
                                                disabled={disabled}
                                                variant={variant}
                                                onSelect={(event) => {
                                                    event.preventDefault();
                                                    event.stopPropagation();
                                                    action.onSelect(rowData);
                                                }}
                                            >
                                                {icon}
                                                {action.label}
                                                {shortcut && <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>}
                                            </DropdownMenuItem>
                                            {separatorAfter && <DropdownMenuSeparator />}
                                        </div>
                                    );
                                })}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        };

        nextColumns.push(actionsColumn);
        return nextColumns;
    }, [columns, hasRowSelection, rowActions]);

    const table = useTable({
        features: dataTableFeatures,
        data: filteredData,
        columns: tableColumns,
        enableRowSelection: hasRowSelection,
        enableSorting: hasSorting,
        manualPagination: Boolean(pagination),
        manualSorting: !hasSorting || sortingConfig?.manual,
        pageCount: pagination?.pageCount,
        getRowId: rowSelectionConfig?.getRowId,
        state: pagination
            ? {
                pagination: {
                    pageIndex: pagination.pageIndex,
                    pageSize: pagination.pageSize,
                },
                columnVisibility,
                rowSelection: resolvedRowSelection,
                sorting: resolvedSorting,
            }
            : {
                columnVisibility,
                rowSelection: resolvedRowSelection,
                sorting: resolvedSorting,
            },
        onPaginationChange: pagination?.onPaginationChange,
        onColumnVisibilityChange: setColumnVisibility,
        onSortingChange: (updater) => {
            if (!sortingConfig?.state) {
                setInternalSorting((prev) =>
                    typeof updater === "function" ? updater(prev) : updater
                );
            }
            sortingConfig?.onChange?.(updater);
        },
        onRowSelectionChange: (updater) => {
            if (!rowSelectionConfig?.state) {
                setInternalRowSelection((prev) =>
                    typeof updater === "function" ? updater(prev) : updater
                );
            }
            rowSelectionConfig?.onChange?.(updater);
        },
    });

    const visibleColumns = table.getVisibleLeafColumns().length || columns.length;
    const canUseColumnSelector = Boolean(columnSelector);
    const selectedCount = table.getSelectedRowModel().rows.length;
    const showSelectedCount = hasRowSelection && (rowSelectionConfig?.showSelectedCount ?? true) && selectedCount > 0;
    const selectableColumns = useMemo(() => {
        const include = selectorConfig?.include;
        const exclude = selectorConfig?.exclude ?? [];

        return table
            .getAllLeafColumns()
            .filter((column) => column.getCanHide())
            .filter((column) => (include ? include.includes(column.id) : true))
            .filter((column) => !exclude.includes(column.id));
    }, [selectorConfig?.exclude, selectorConfig?.include, table]);
    const hiddenSelectableColumnCount = selectableColumns.filter((column) => !column.getIsVisible()).length;

    useEffect(() => {
        if (!hasRowSelection || !rowSelectionConfig?.onSelectedRowsChange) return;
        rowSelectionConfig.onSelectedRowsChange(
            table.getSelectedRowModel().rows.map((row) => row.original)
        );
    }, [hasRowSelection, rowSelectionConfig, table, resolvedRowSelection]);

    useEffect(() => {
        const storageKey = columnVisibilityStorageKey;
        if (!storageKey) return;

        try {
            const raw = window.localStorage.getItem(storageKey);
            if (!raw) return;

            const parsed = JSON.parse(raw) as unknown;
            if (!parsed || typeof parsed !== "object") return;

            const nextVisibility: ColumnVisibilityState = {};
            for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
                if (typeof value === "boolean") {
                    nextVisibility[key] = value;
                }
            }

            setColumnVisibility((prev) => ({ ...prev, ...nextVisibility }));
        } catch {
            // ignore malformed storage payloads
        } finally {
            setIsColumnVisibilityReady(true);
        }
    }, [columnVisibilityStorageKey]);

    useEffect(() => {
        const storageKey = columnVisibilityStorageKey;
        if (!storageKey || !isColumnVisibilityReady) return;

        try {
            window.localStorage.setItem(storageKey, JSON.stringify(columnVisibility));
        } catch {
            // ignore storage write failures (private mode, quota, etc.)
        }
    }, [columnVisibility, columnVisibilityStorageKey, isColumnVisibilityReady]);

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-muted-foreground">{errorMessage}</p>
                {onRetry && (
                    <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
                        Erneut versuchen
                    </Button>
                )}
            </div>
        );
    }

    if (!isColumnVisibilityReady) {
        return (
            <div className="space-y-4">
                <Table>
                    <TableBody>
                        {Array.from({ length: loadingRowCount }).map((_, rowIndex) => (
                            <TableRow key={`loading-${rowIndex}`}>
                                {Array.from({ length: columns.length }).map((__, cellIndex) => (
                                    <TableCell key={`loading-${rowIndex}-${cellIndex}`}>
                                        <Skeleton className="h-4 w-full max-w-[120px]" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {(search || toolbar || canUseColumnSelector || showSelectedCount) && (
                <div className="space-y-2">
                    {(search || toolbar) && (
                        <div className="flex flex-wrap items-center gap-3">
                            {search ? (
                                <div className={cn("w-full max-w-sm", search.className)}>
                                    <InputSearch
                                        value={searchValue}
                                        onChange={(event) => setSearchValue(event.target.value)}
                                        placeholder={search.placeholder ?? "Suchen..."}
                                    />
                                </div>
                            ) : null}
                            {toolbar ? (
                                <div className="ml-auto flex items-center gap-2">
                                    {toolbar}
                                </div>
                            ) : null}
                        </div>
                    )}

                    {(showSelectedCount || (canUseColumnSelector && selectableColumns.length > 0)) && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {canUseColumnSelector && selectableColumns.length > 0 && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="relative h-7 gap-1.5 text-[10px]"
                                        >
                                            <Columns3 className="size-3" />
                                            {selectorConfig?.triggerLabel ?? "Spalten"}
                                            {hiddenSelectableColumnCount > 0 && (
                                                <span
                                                    className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-foreground/70"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start" className="w-48">
                                        <DropdownMenuLabel>
                                            {selectorConfig?.label ?? "Spalten anzeigen"}
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {selectableColumns.map((column) => (
                                            <DropdownMenuCheckboxItem
                                                key={column.id}
                                                checked={column.getIsVisible()}
                                                onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                                            >
                                                {getColumnLabel(column)}
                                            </DropdownMenuCheckboxItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}

                            {showSelectedCount && (
                                <Badge variant="outline" className="text-[10px]">
                                    {selectedCount} ausgewählt
                                </Badge>
                            )}
                        </div>
                    )}
                </div>
            )}

            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <TableHead
                                    key={header.id}
                                    className={cn(
                                        header.column.id === "__select" && "w-10 pl-2 pr-1",
                                        header.column.id === "__actions" && "w-10 text-right"
                                    )}
                                >
                                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                                        <button
                                            type="button"
                                            onClick={header.column.getToggleSortingHandler()}
                                            className="group inline-flex items-center gap-1 cursor-pointer"
                                        >
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                            <span
                                                className={cn(
                                                    "transition-opacity",
                                                    header.column.getIsSorted()
                                                        ? "opacity-100"
                                                        : "opacity-0 group-hover:opacity-100"
                                                )}
                                            >
                                                {header.column.getIsSorted() === "asc" ? (
                                                    <ArrowUp className="size-3.5" />
                                                ) : header.column.getIsSorted() === "desc" ? (
                                                    <ArrowDown className="size-3.5" />
                                                ) : (
                                                    <ArrowUpDown className="size-3.5" />
                                                )}
                                            </span>
                                        </button>
                                    ) : (
                                        flexRender(header.column.columnDef.header, header.getContext())
                                    )}
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>

                <TableBody>
                    {isLoading ? (
                        Array.from({ length: loadingRowCount }).map((_, rowIndex) => (
                            <TableRow key={`loading-${rowIndex}`}>
                                {Array.from({ length: visibleColumns }).map((__, cellIndex) => (
                                    <TableCell key={`loading-${rowIndex}-${cellIndex}`}>
                                        <Skeleton className="h-4 w-full max-w-[120px]" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : table.getRowModel().rows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={visibleColumns} className="h-24 text-center text-sm text-muted-foreground">
                                {emptyMessage}
                            </TableCell>
                        </TableRow>
                    ) : (
                        table.getRowModel().rows.map((row) => (
                            <TableRow
                                key={row.id}
                                onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                                className={cn(
                                    onRowClick && "cursor-pointer",
                                    getRowClassName?.(row.original)
                                )}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell
                                        key={cell.id}
                                        className={cn(
                                            cell.column.id === "__select" && "w-10 pl-2 pr-1",
                                            cell.column.id === "__actions" && "w-10 text-right"
                                        )}
                                    >
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {pagination && pagination.pageCount > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                        {typeof pagination.total === "number"
                            ? `${pagination.total} Einträge`
                            : `Seite ${pagination.pageIndex + 1} von ${pagination.pageCount}`}
                    </p>
                    <div className="flex items-center gap-1.5">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                pagination.onPaginationChange({
                                    pageIndex: Math.max(0, pagination.pageIndex - 1),
                                    pageSize: pagination.pageSize,
                                })
                            }
                            disabled={pagination.pageIndex <= 0}
                        >
                            <CaretLeftIcon className="size-3.5" />
                            <span className="hidden sm:inline">Zurück</span>
                        </Button>

                        <div className="flex items-center gap-1 px-2">
                            <span className="text-xs tabular-nums">{pagination.pageIndex + 1}</span>
                            <span className="text-xs text-muted-foreground">/</span>
                            <span className="text-xs text-muted-foreground tabular-nums">{pagination.pageCount}</span>
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                pagination.onPaginationChange({
                                    pageIndex: Math.min(pagination.pageCount - 1, pagination.pageIndex + 1),
                                    pageSize: pagination.pageSize,
                                })
                            }
                            disabled={pagination.pageIndex >= pagination.pageCount - 1}
                        >
                            <span className="hidden sm:inline">Nächste</span>
                            <CaretRightIcon className="size-3.5" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

export type {
    DataTableProps,
    DataTableSearch,
    DataTablePagination,
    DataTableRowAction,
    DataTableRowActions,
    DataTableColumnSelector,
    DataTableRowSelection,
    DataTableSorting,
};
