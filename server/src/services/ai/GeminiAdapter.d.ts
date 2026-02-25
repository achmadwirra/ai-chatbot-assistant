import type { AIProvider, Message } from './AIProvider.js';
export declare class GeminiAdapter implements AIProvider {
    private genAI;
    private model;
    constructor(model?: string);
    streamChat(messages: Message[], signal?: AbortSignal): AsyncGenerator<string>;
    private prepareAttachments;
}
//# sourceMappingURL=GeminiAdapter.d.ts.map