export interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
    attachments?: {
        url: string;
        mimeType: string;
    }[];
}
export interface AIProvider {
    /**
     * Streams a chat response from the AI provider.
     * @param messages The conversation history, including the latest user message.
     * @param signal AbortSignal to cancel the request.
     * @returns An AsyncGenerator yielding chunks of the response text.
     */
    streamChat(messages: Message[], signal?: AbortSignal): AsyncGenerator<string>;
}
//# sourceMappingURL=AIProvider.d.ts.map