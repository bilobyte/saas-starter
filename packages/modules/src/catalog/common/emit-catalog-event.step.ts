import { nestStep } from "../../common";
import { CatalogEventKey } from "../types";

/**
 * Input for the emit catalog event step
 */
export interface EmitCatalogEventInput<TPayload = unknown> {
    event: CatalogEventKey;
    payload: TPayload;
}

/**
 * Reusable step for emitting catalog domain events
 * 
 * @example
 * ```typescript
 * const eventInput = transform(product, (p) => ({
 *     event: CatalogEvents.PRODUCT_CREATED,
 *     payload: { product: p, timestamp: new Date() }
 * }));
 * emitCatalogEventStep(eventInput);
 * ```
 */
export const emitCatalogEventStep = nestStep<EmitCatalogEventInput, void>(
    "catalog.emit-event",
    async ({ input, container }) => {
        const eventEmitter = container.eventEmitter;
        eventEmitter.emit(input.event, input.payload);
    }
);
