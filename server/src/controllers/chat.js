import { GroqAdapter } from '../services/ai/GroqAdapter.js';
import prisma from '../prisma.js';
const groqProvider = new GroqAdapter();
const generateTitle = async (message, conversationId) => {
    try {
        const prompt = `Summarize the following message into a short, catchy title (max 5 words): "${message}"`;
        let title = '';
        const stream = groqProvider.streamChat([{ role: 'user', content: prompt }]);
        for await (const chunk of stream) {
            title += chunk;
        }
        title = title.replace(/^["']|["']$/g, '').trim();
        if (title.length > 50)
            title = title.substring(0, 47) + '...';
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { title }
        });
    }
    catch (error) {
        console.error('Error generating title:', error);
    }
};
export const streamChat = async (req, res) => {
    const { messages, conversationId } = req.body;
    const userId = req.user.userId;
    if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Messages are required and must be an array' });
    }
    let currentConversationId = conversationId;
    const lastUserMessage = messages[messages.length - 1];
    const hasAttachments = messages.some(m => m.attachments && m.attachments.length > 0);
    const activeAIProvider = new GroqAdapter(hasAttachments ? 'llama-3.2-11b-vision-preview' : 'llama-3.3-70b-versatile');
    try {
        if (!currentConversationId) {
            const title = lastUserMessage.content.substring(0, 50) + (lastUserMessage.content.length > 50 ? '...' : '');
            const conversation = await prisma.conversation.create({
                data: {
                    title: 'New Chat',
                    userId,
                    model: hasAttachments ? 'llama-3.2-11b-vision-preview' : 'llama-3.3-70b-versatile',
                    messages: {
                        create: {
                            role: 'USER',
                            content: lastUserMessage.content,
                            attachments: lastUserMessage.attachments,
                        },
                    },
                },
            });
            currentConversationId = conversation.id;
            generateTitle(lastUserMessage.content, conversation.id);
        }
        else {
            const conversation = await prisma.conversation.findFirst({
                where: { id: currentConversationId, userId, deletedAt: null },
            });
            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }
            await prisma.message.create({
                data: {
                    role: 'USER',
                    content: lastUserMessage.content,
                    attachments: lastUserMessage.attachments,
                    conversationId: currentConversationId,
                },
            });
        }
    }
    catch (error) {
        console.error('Database error before streaming:', error);
        if (!currentConversationId) {
            return res.status(500).json({ error: 'Failed to initialize conversation' });
        }
    }
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();
    res.write(`data: ${JSON.stringify({ conversationId: currentConversationId })}\n\n`);
    if (res.flush) {
        res.flush();
    }
    const abortController = new AbortController();
    req.on('close', () => {
        console.log('Client disconnected. Aborting...');
    });
    let accumulatedContent = '';
    try {
        const stream = activeAIProvider.streamChat(messages, abortController.signal);
        for await (const chunk of stream) {
            if (abortController.signal.aborted)
                break;
            accumulatedContent += chunk;
            res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
            if (res.flush) {
                res.flush();
            }
        }
        if (currentConversationId && accumulatedContent) {
            prisma.message.create({
                data: {
                    role: 'ASSISTANT',
                    content: accumulatedContent,
                    conversationId: currentConversationId,
                },
            }).catch((err) => console.error('Error saving assistant message:', err));
            prisma.conversation.update({
                where: { id: currentConversationId },
                data: { updatedAt: new Date() },
            }).catch((err) => console.error('Error updating conversation:', err));
        }
        res.write('data: [DONE]\n\n');
    }
    catch (error) {
        console.error('Streaming error:', error);
        res.write(`data: ${JSON.stringify({ error: error.message || 'Internal Server Error' })}\n\n`);
    }
    finally {
        res.end();
    }
};
//# sourceMappingURL=chat.js.map