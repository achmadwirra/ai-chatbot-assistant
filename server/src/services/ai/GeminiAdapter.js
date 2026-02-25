import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs/promises';
import path from 'path';
import { env } from '../../env.js';
export class GeminiAdapter {
    genAI;
    model;
    constructor(model = 'gemini-2.0-flash') {
        this.genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
        this.model = model;
    }
    async *streamChat(messages, signal) {
        if (messages.length === 0) {
            throw new Error('No messages provided');
        }
        const generativeModel = this.genAI.getGenerativeModel({ model: this.model });
        // Keep last 10 messages for context sliding as requested
        const recentMessages = messages.slice(-10);
        const history = await Promise.all(recentMessages.slice(0, -1).map(async (msg) => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [
                { text: msg.content },
                ...(await this.prepareAttachments(msg.attachments))
            ],
        })));
        const lastMessage = recentMessages[recentMessages.length - 1];
        const chatSession = generativeModel.startChat({
            history,
        });
        const lastMessageParts = [
            { text: lastMessage.content },
            ...(await this.prepareAttachments(lastMessage.attachments))
        ];
        const result = await chatSession.sendMessageStream(lastMessageParts);
        for await (const chunk of result.stream) {
            if (signal?.aborted) {
                break;
            }
            const chunkText = chunk.text();
            if (chunkText) {
                yield chunkText;
            }
        }
    }
    async prepareAttachments(attachments) {
        if (!attachments || attachments.length === 0)
            return [];
        return Promise.all(attachments.map(async (attachment) => {
            try {
                const filename = attachment.url.split('/').pop();
                if (!filename)
                    throw new Error('Invalid attachment URL');
                const filePath = path.join(process.cwd(), 'server/public/uploads', filename);
                const fileData = await fs.readFile(filePath);
                return {
                    inlineData: {
                        data: fileData.toString('base64'),
                        mimeType: attachment.mimeType
                    }
                };
            }
            catch (error) {
                console.error('Error reading attachment:', error);
                return { text: `[Error loading attachment: ${attachment.url}]` };
            }
        }));
    }
}
//# sourceMappingURL=GeminiAdapter.js.map