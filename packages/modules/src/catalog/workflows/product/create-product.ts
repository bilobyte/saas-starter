import { emitCatalogEventStep } from "@/catalog/common/emit-catalog-event.step";
import { CreateProductsStepInput, createProductStep } from "./steps";
import { CatalogEvents } from "@/catalog/types";
import { nestWorkflow, WorkflowResponse } from "@/common";

export const createProductWorkflow = nestWorkflow<CreateProductsStepInput, any>(
    "catalog.product.create",
    ({ input }) => {
        const product = createProductStep(input);

        // Emit event after product is created
        emitCatalogEventStep({
            event: CatalogEvents.PRODUCT_CREATED,
            payload: product,
        });

        return new WorkflowResponse(product);
    }
);
