type RepositoryErrorOptions = {
    message?: string;
    cause?: unknown;
}

export class RepositoryError extends Error {
    readonly code = 'REPOSITORY_ERROR' as const;

    constructor(options?: RepositoryErrorOptions) {
        super(options?.message || 'Repository error');
        this.name = 'RepositoryError';
        this.cause = options?.cause;
    }
}

// todo: remove this file. already present in packages/modules/src/common/repository-error.ts