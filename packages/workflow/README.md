# Workflow

NestJS-agnostic workflow utilities implementing a simple saga pattern.
This package provides a Medusa-like composer API to compose steps with compensations.

## Example
```ts
const createProductStep = createStep(
    "create-product",
    ({ input, services }) => services.catalogService.createProduct(input),
    ({ data, services }) => services.catalogService.deleteProduct(data.id)
);

const emitProductCreated = createStep(
    "emit-product-created",
    ({ input, services }) =>
        services.eventEmitter.emit("catalog.product.created", {
            productId: input.id
        })
);

const createProductWorkflow = createWorkflow(
    "create-product",
    { services: { catalogService, eventEmitter } },
    ({ input }) => {
        const product = createProductStep(input);
        const payload = transform({ product }, ({ product }) => ({
            productId: product.id
        }));

        emitProductCreated(payload);
        return new WorkflowResponse(product);
    }
);

const { result } = await createProductWorkflow.run({
    input: { title: "Shirt", price: 10 }
});
```

## Parallelize
```ts
createWorkflow(
    "parallel-example",
    { services },
    ({ input }) => {
        const stepA = createStepA(input);
        const stepB = createStepB(input);

        parallelize(stepA, stepB);

        return new WorkflowResponse({ stepA, stepB });
    }
);
```
