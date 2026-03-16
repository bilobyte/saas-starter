import type { CompensationFn, InputRef, StepFn, StepRef } from "./types";

export class WorkflowResponse<TResult> {
    constructor(public readonly result: TResult) { }
}

type WorkflowNode =
    | { type: "step"; name: string }
    | { type: "parallel"; steps: string[] };

type StepDefinition<TInput, TServices, TData = unknown> = {
    name: string;
    inputRef: unknown;
    run: StepFn<TInput, TServices, TData>;
    compensate?: CompensationFn<TInput, TServices, TData>;
};

type ComposerContext = {
    workflowId: string;
    steps: Map<string, StepDefinition<unknown, unknown, unknown>>;
    order: WorkflowNode[];
    output: unknown;
};

let activeComposerContext: ComposerContext | null = null;
const workflowRegistry = new Map<string, ComposerContext>();

const inputPlaceholder: InputRef = { __input__: true };
const transformRegistry = new Map<
    string,
    {
        values: unknown;
        fns: Array<
            (value: unknown, context: WorkflowContext<unknown, unknown>) =>
                | unknown
                | Promise<unknown>
        >;
    }
>();

export const createStep = <TInput, TServices, TData = unknown>(
    name: string,
    run: StepFn<TInput, TServices, TData>,
    compensate?: CompensationFn<TInput, TServices, TData>
) => {
    return (input?: unknown): StepRef<TData> => {
        if (!activeComposerContext) {
            throw new Error(
                "createStep must be used inside a createWorkflow definition"
            );
        }

        if (activeComposerContext.steps.has(name)) {
            throw new Error(`Workflow step "${name}" already exists.`);
        }

        activeComposerContext.steps.set(name, {
            name,
            inputRef: input,
            run: run as StepFn<unknown, unknown, unknown>,
            compensate: compensate as
                | CompensationFn<unknown, unknown, unknown>
                | undefined
        });
        activeComposerContext.order.push({ type: "step", name });

        return { __step__: name } as StepRef<TData>;
    };
};

export const parallelize = <TResult extends (StepRef | undefined)[]>(
    ...steps: TResult
): TResult => {
    if (!activeComposerContext) {
        throw new Error("parallelize must be used inside a createWorkflow definition");
    }

    const stepNames = steps
        .filter((step): step is StepRef => Boolean(step))
        .map((step) => step.__step__);

    if (stepNames.length < 2) {
        throw new Error("parallelize requires at least two steps");
    }

    const order = activeComposerContext.order;
    const indices = order
        .map((node, index) => ({ node, index }))
        .filter(
            ({ node }) =>
                node.type === "step" && stepNames.includes(node.name)
        )
        .map(({ index }) => index);

    if (indices.length !== stepNames.length) {
        throw new Error("parallelize steps must exist in the workflow");
    }

    const orderedSteps = order
        .filter(
            (node) => node.type === "step" && stepNames.includes(node.name)
        )
        .map((node) => (node as { name: string }).name);

    indices
        .sort((a, b) => b - a)
        .forEach((index) => order.splice(index, 1));

    const insertAt = Math.min(...indices);
    order.splice(insertAt, 0, { type: "parallel", steps: orderedSteps });

    return steps;
};

export const transform = <TValues, TResult>(
    values: TValues,
    ...fns: Array<
        (value: TValues, context: WorkflowContext<unknown, unknown>) =>
            | TResult
            | Promise<TResult>
    >
) => {
    if (!activeComposerContext) {
        throw new Error("transform must be used inside a createWorkflow definition");
    }

    const id = Math.random().toString(36).slice(2);
    transformRegistry.set(id, {
        values,
        fns: fns as Array<
            (value: unknown, context: WorkflowContext<unknown, unknown>) =>
                | unknown
                | Promise<unknown>
        >
    });

    return { __transform__: id } as unknown as TResult;
};

type WorkflowRunnerOptions<TServices> = {
    services: TServices;
};

type WorkflowRunner<TInput, TResult> = {
    name: string;
    run: (options: { input: TInput }) => Promise<{ result: TResult }>;
};

export type WorkflowContext<TInput, TServices> = {
    input: TInput;
    services: TServices;
};

export function createWorkflow<TInput, TServices, TResult>(
    name: string,
    options: WorkflowRunnerOptions<TServices>,
    composer: (
        context: WorkflowContext<TInput, TServices>
    ) => void | WorkflowResponse<TResult | StepRef<TResult>> | StepRef<TResult>
): WorkflowRunner<TInput, TResult> {
    const context: ComposerContext = {
        workflowId: name,
        steps: new Map(),
        order: [],
        output: undefined
    };

    activeComposerContext = context;
    context.output = composer({
        input: inputPlaceholder as unknown as TInput,
        services: options.services
    });
    activeComposerContext = null;
    workflowRegistry.set(name, context);

    return {
        name,
        run: async ({ input }: { input: TInput }) => {
            const servicesWithEmitter = options.services;

            const stepResults = new Map<string, unknown>();
            const completed: Array<{
                step: StepDefinition<TInput, TServices, unknown>;
                data: unknown;
                input: unknown;
            }> = [];

            const resolveValue = async (value: unknown): Promise<unknown> => {
                if (isInputRef(value)) {
                    return input;
                }

                if (isStepRef(value)) {
                    return stepResults.get(value.__step__);
                }

                if (isTransformRef(value)) {
                    const transformEntry = transformRegistry.get(
                        value.__transform__
                    );
                    if (!transformEntry) {
                        throw new Error(
                            `Transform "${value.__transform__}" was not found.`
                        );
                    }

                    const resolvedValues = await resolveValue(
                        transformEntry.values
                    );
                    let current = resolvedValues;
                    for (const fn of transformEntry.fns) {
                        current = await fn(current, {
                            input,
                            services: servicesWithEmitter
                        });
                    }
                    return current;
                }

                if (Array.isArray(value)) {
                    return Promise.all(
                        value.map((entry) => resolveValue(entry))
                    );
                }

                if (value && typeof value === "object") {
                    const resolved: Record<string, unknown> = {};
                    const entries = Object.entries(value);
                    for (const [key, entry] of entries) {
                        resolved[key] = await resolveValue(entry);
                    }
                    return resolved;
                }

                return value;
            };

            const runStep = async (stepName: string) => {
                const step = context.steps.get(stepName);
                if (!step) {
                    throw new Error(
                        `Workflow step "${stepName}" not found.`
                    );
                }

                const resolvedInput = (await resolveValue(
                    step.inputRef
                )) as TInput;
                const data = await step.run({
                    input: resolvedInput,
                    services: servicesWithEmitter
                });

                stepResults.set(step.name, data);
                completed.push({ step, data, input: resolvedInput });
                return data;
            };

            try {
                for (const node of context.order) {
                    if (node.type === "step") {
                        await runStep(node.name);
                    } else {
                        const results = await Promise.allSettled(
                            node.steps.map((stepName) => runStep(stepName))
                        );

                        const rejected = results.find(
                            (result) => result.status === "rejected"
                        );

                        if (rejected && rejected.status === "rejected") {
                            throw rejected.reason;
                        }
                    }
                }
            } catch (error) {
                for (const completedStep of completed.reverse()) {
                    if (completedStep.step.compensate) {
                        await completedStep.step.compensate({
                            input: completedStep.input as TInput,
                            services: servicesWithEmitter,
                            data: completedStep.data,
                            error
                        });
                    }
                }
                throw error;
            }

            const unwrap = async (value: unknown): Promise<unknown> => {
                if (value instanceof WorkflowResponse) {
                    return unwrap(value.result);
                }
                return resolveValue(value);
            };

            return {
                result: (await unwrap(context.output)) as TResult
            };
        }
    };
}

const isStepRef = (value: unknown): value is StepRef => {
    return Boolean(value && typeof value === "object" && "__step__" in value);
};

const isInputRef = (value: unknown): value is InputRef => {
    return Boolean(value && typeof value === "object" && "__input__" in value);
};

const isTransformRef = (
    value: unknown
): value is { __transform__: string } => {
    return Boolean(value && typeof value === "object" && "__transform__" in value);
};

export type { WorkflowStep } from "./types";
