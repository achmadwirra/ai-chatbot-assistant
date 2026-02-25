import OpenAI from 'openai';
import { env } from '../../env.js';
import fs from 'fs/promises';
import path from 'path';
export class GroqAdapter {
    client;
    model;
    constructor(model = 'llama-3.3-70b-versatile') {
        this.client = new OpenAI({
            apiKey: env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        });
        this.model = model;
    }
    async *streamChat(messages, signal) {
        const formattedMessages = await Promise.all(messages.map(async (msg) => {
            const role = msg.role.toLowerCase() === 'user' ? 'user' : msg.role.toLowerCase() === 'assistant' ? 'assistant' : 'system';
            if (!msg.attachments || msg.attachments.length === 0) {
                return { role, content: msg.content };
            }
            const contentParts = [
                { type: 'text', text: msg.content },
            ];
            for (const attachment of msg.attachments) {
                try {
                    const filename = attachment.url.split('/').pop();
                    if (filename) {
                        const filePath = path.join(process.cwd(), 'public/uploads', filename);
                        const fileData = await fs.readFile(filePath);
                        const base64Data = fileData.toString('base64');
                        const dataUrl = `data:${attachment.mimeType};base64,${base64Data}`;
                        contentParts.push({
                            type: 'image_url',
                            image_url: { url: dataUrl },
                        });
                    }
                }
                catch (error) {
                    console.error('Error reading attachment for Groq:', error);
                }
            }
            return { role, content: contentParts };
        }));
        const stream = await this.client.chat.completions.create({
            model: this.model,
            messages: formattedMessages,
            stream: true,
        }, { signal });
        for await (const chunk of stream) {
            if (chunk.choices[0]?.delta?.content) {
                yield chunk.choices[0].delta.content;
            }
        }
    }
}
//# sourceMappingURL=GroqAdapter.js.map