type Select = string;

export type RelationNode = {
    /**
     * Select for the current level.
     * Examples: "*", "id,name", "displayName:name", "address->city"
     * Default: "*"
     */
    $select?: Select;

    /**
     * Child relations to embed.
     * Array because `$ref` already defines the emitted relation token.
     */
    $relations?: RelationRefNode[];
};

export type RelationRefNode = {
    /**
     * PostgREST/Supabase relation reference to emit in select().
     *
     * Examples:
     * - "item_variant"
     * - "alias:table"
     * - "orchestral_sections!inner"
     * - "end_scan:scans!scan_id_end"
     */
    $ref: string;
    node: RelationNode;
};

export type RelationTree = RelationNode;

export type BuildSelectOptions = {
    relationTree: RelationTree;
    /**
     * Which relations to include in the select string
     * @example
     * - "*"
     * - ["items", "variants"]
     */
    include?: string[] | "*";
};

export function buildSelect({ relationTree, include }: BuildSelectOptions): string {
    let root = relationTree;

    // Filter root relations if 'include' is provided
    if (root.$relations) {
        if (include === "*") {
            // Keep all relations
        } else if (include) {
            const includeArr = Array.isArray(include) ? include : [include];

            if (includeArr.length > 0 && !includeArr.includes("*")) {
                root = {
                    ...root,
                    $relations: root.$relations.filter(rel => {
                        const alias = getRelationAlias(rel.$ref);
                        return includeArr.includes(alias);
                    })
                };
            }
        } else {
            // No include provided (or empty) -> No relations
            root = {
                ...root,
                $relations: []
            };
        }
    }

    return buildNodeSelect(root);
}

function getRelationAlias(ref: string): string {
    const r = normalizeRef(ref);
    // Handle "alias:table" -> return "alias"
    if (r.includes(":")) {
        return r.split(":")[0]!.trim();
    }
    // Handle "table!hint" -> return "table"
    if (r.includes("!")) {
        return r.split("!")[0]!.trim();
    }
    return r;
}

function buildNodeSelect(node: RelationNode): string {
    const selfSelect = normalizeSelect(node.$select);
    const relations = node.$relations ?? [];

    if (relations.length === 0) return selfSelect;

    const relationSelects = relations.map((rel) => {
        const ref = normalizeRef(rel.$ref);
        const childSelect = buildNodeSelect(rel.node);
        return `${ref}(${childSelect})`;
    });

    return `${selfSelect}, ${relationSelects.join(", ")}`;
}

function normalizeSelect(sel?: string): string {
    const s = (sel ?? "*").trim();
    return s.length ? s : "*";
}

function normalizeRef(ref: string): string {
    const r = ref.trim();
    if (!r) throw new Error("Relation $ref must be a non-empty string.");
    if (/[(),]/.test(r)) {
        throw new Error(
            `Invalid relation $ref "${ref}". Do not include parentheses or commas; only the relation reference token.`
        );
    }
    return r;
}
