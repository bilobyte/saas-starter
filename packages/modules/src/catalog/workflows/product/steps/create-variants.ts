import { nestStep } from "@/common";
import { CreateVariantsStepInput } from "./type";

export const createVariantsStep = nestStep<CreateVariantsStepInput, void>("variants-create",
    async ({ input, container }) => {
        // container.resolve()
    },
    async ({ input, container }) => {

    }
)