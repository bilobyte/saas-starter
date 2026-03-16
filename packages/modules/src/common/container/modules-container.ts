import { Injectable, OnModuleInit, Type } from "@nestjs/common";
import { ModuleRef } from "@nestjs/core";
import { EventEmitter2 } from "@nestjs/event-emitter";

/**
 * ModulesContainer - A service locator that wraps NestJS's ModuleRef
 * 
 * Provides an API for resolving services within workflow steps
 * without explicit dependency injection.
 * 
 * Usage in workflows/steps:
 * ```typescript
 * const productService = container.resolve(ProductService);
 * ```
 */
@Injectable()
export class ModulesContainer implements OnModuleInit {
    private static instance: ModulesContainer;

    constructor(private readonly moduleRef: ModuleRef) { }

    onModuleInit() {
        ModulesContainer.instance = this;
    }

    /**
     * Resolve any injectable by its class token
     * @param token - The class/injection token
     * @returns The resolved instance
     */
    resolve<T>(token: Type<T>): T {
        return this.moduleRef.get(token, { strict: false });
    }

    /**
     * Shorthand for EventEmitter2 - commonly used in workflows
     */
    get eventEmitter(): EventEmitter2 {
        return this.resolve(EventEmitter2);
    }

    /**
     * Static accessor for use in workflow steps (non-DI context)
     * @throws Error if CoreModule hasn't been initialized
     */
    static getContainer(): ModulesContainer {
        if (!this.instance) {
            throw new Error(
                "ModulesContainer not initialized. " +
                "Ensure CoreModule is imported in your root module."
            );
        }
        return this.instance;
    }

    /**
     * Check if container is initialized
     */
    static isInitialized(): boolean {
        return !!this.instance;
    }
}
