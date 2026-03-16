export type EventPayload = Record<string, unknown>;

export type StepRef<TData = unknown> = {
    __step__: string;
    __type?: TData;
};

export type InputRef = {
    __input__: true;
};

export type TransformRef<TResult = unknown> = {
    __transform__: string;
    __type?: TResult;
};

export type StepContext<TInput, TServices> = {
    input: TInput;
    services: TServices;
};

export type StepCompensationContext<TInput, TServices, TData> = StepContext<
    TInput,
    TServices
> & {
    data: TData;
    error: unknown;
};

export type StepFn<TInput, TServices, TData = void> = (
    context: StepContext<TInput, TServices>
) => Promise<TData> | TData;

export type CompensationFn<TInput, TServices, TData> = (
    context: StepCompensationContext<TInput, TServices, TData>
) => Promise<void> | void;

export type WorkflowStep<TInput, TServices, TData = unknown> = {
    name: string;
    run: StepFn<TInput, TServices, TData>;
    compensate?: CompensationFn<TInput, TServices, TData>;
};

export type WorkflowRunContext<TInput, TServices> = {
    input: TInput;
    services: TServices;
    steps: ReadonlyMap<string, unknown>;
    error?: unknown;
};

export type WorkflowData<TInput> = TInput;
