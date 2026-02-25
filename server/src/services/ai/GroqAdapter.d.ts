import type { AIProvider, Message } from './AIProvider.js';
export declare class GroqAdapter implements AIProvider {
    private client;
    private model;
    constructor(model?: string);
    streamChat(messages: Message[], signal?: AbortSignal): AsyncGenerator<string>;
}
//# sourceMappingURL=GroqAdapter.d.ts.map