import { createStep, createWorkflow, WorkflowResponse, StepRef } from "@starter/workflow";
import { ModulesContainer } from "../container";

// ============================================================
// TYPES
// ============================================================

/**
 * Standard services available in all NestJS workflow steps
 */
export interface NestServices {
    container: ModulesContainer;
}

/**
 * Context passed to NestJS workflow steps
 * Container is always available for service resolution
 */
export interface NestStepContext<TInput> {
    input: TInput;
    container: ModulesContainer;
}

/**
 * Context passed to NestJS workflow composers
 */
export interface NestWorkflowContext<TInput> {
    input: TInput;
    container: ModulesContainer;
}

// ============================================================
// STEP FACTORY
// ============================================================

/**
 * Step function signature for NestJS steps
 * Receives input and container directly (no services wrapper)
 */
type NestStepFn<TInput, TOutput> = (
    context: NestStepContext<TInput>
) => Promise<TOutput> | TOutput;

/**
 * Compensation function signature for NestJS steps
 */
type NestCompensationFn<TInput, TOutput> = (
    context: NestStepContext<TInput> & { data: TOutput; error: unknown }
) => Promise<void> | void;

/**
 * Creates a workflow step that automatically has access to ModuleContainer
 * 
 * @example
 * ```typescript
 * const createProductStep = nestStep(
 *     "catalog.create-product",
 *     async ({ input, container }) => {
 *         const productService = container.resolve(ProductService);
 *         return productService.create(input);
 *     }
 * );
 * ```
 */
export function nestStep<TInput, TOutput>(
    name: string,
    run: NestStepFn<TInput, TOutput>,
    compensate?: NestCompensationFn<TInput, TOutput>
) {
    // Wrap with the standard createStep, mapping services.container to context.container
    return createStep<TInput, NestServices, TOutput>(
        name,
        async ({ input, services }) => {
            return run({ input, container: services.container });
        },
        compensate
            ? async ({ input, services, data, error }) => {
                return compensate({ input, container: services.container, data, error });
            }
            : undefined
    );
}

// ============================================================
// WORKFLOW FACTORY
// ============================================================

/**
 * Workflow composer function signature
 * Receives input placeholder and container for service resolution
 */
type NestWorkflowComposer<TInput, TResult> = (
    context: NestWorkflowContext<TInput>
) => void | WorkflowResponse<TResult | StepRef<TResult>> | StepRef<TResult>;

/**
 * Creates a NestJS-aware workflow that automatically injects ModuleContainer
 * 
 * The workflow factory takes a container and returns the workflow runner.
 * No need to manually specify `services: { container }`.
 * 
 * @example
 * ```typescript
 * export const createProductWorkflow = nestWorkflow<CreateProductInput, CreateProductOutput>(
 *     "catalog.create-product",
 *     ({ input, container }) => {
 *         const product = createProductStep(input);
 *         const eventPayload = transform(product, (p) => ({
 *             event: CatalogEvents.PRODUCT_CREATED,
 *             payload: { product: p, timestamp: new Date() },
 *         }));
 *         emitCatalogEventStep(eventPayload);
 *     return new WorkflowResponse(product);
 *     }
 * );
 *
 * // Usage - import workflow directly and pass container:
 * const result = await createProductWorkflow(container).run({ input: {...} });
 * ```
 */
export function nestWorkflow<TInput, TResult>(
    name: string,
    composer: NestWorkflowComposer<TInput, TResult>
) {
    return (container: ModulesContainer) =>
        createWorkflow<TInput, NestServices, TResult>(
            name,
            { services: { container } },
            (context) => composer({
                input: context.input,
                container: context.services.container,
            })
        );
}

// ============================================================
// RE-EXPORTS for convenience
// ============================================================

// Re-export workflow utilities so you don't need to import from two places
export { WorkflowResponse, transform, parallelize } from "@starter/workflow";
export type { StepRef, TransformRef } from "@starter/workflow";
