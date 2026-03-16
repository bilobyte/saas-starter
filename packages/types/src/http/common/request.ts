export type RelationParams<TRelation extends string = string> = {
    /**
     * Which relations to include
     * @example
     * include: ["item_variants", "item_modifier_groups", "item_tags"]
     * include: "*"
     */
    include?: TRelation[]
};

export type PaginationParams = {
    pagination?: {
        limit?: number;
        offset?: number;
    }
};

export type OrderParams = {
    /**
     * desc: -
    */
    order?: string
}

export type FilterParams<T> = {
    filter?: T
    withDeleted?: boolean
}

export type ListParams<TRelation extends string = string, TFilter extends Record<string, any> = {}> =
    & RelationParams<TRelation>
    & PaginationParams
    & FilterParams<TFilter>
    & OrderParams

export type GetParams<TRelation extends string = string> = RelationParams<TRelation>;