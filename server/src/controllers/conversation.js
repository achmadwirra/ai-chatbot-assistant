import prisma from '../prisma.js';
export const getConversations = async (req, res) => {
    const userId = req.user.userId;
    try {
        const conversations = await prisma.conversation.findMany({
            where: {
                userId,
                deletedAt: null,
            },
            select: {
                id: true,
                title: true,
                updatedAt: true,
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });
        return res.json(conversations);
    }
    catch (error) {
        console.error('Error fetching conversations:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};
export const getConversation = async (req, res) => {
    const userId = req.user.userId;
    const { id } = req.params;
    try {
        const conversation = await prisma.conversation.findFirst({
            where: {
                id,
                userId,
                deletedAt: null,
            },
            include: {
                messages: {
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
            },
        });
        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }
        return res.json(conversation);
    }
    catch (error) {
        console.error('Error fetching conversation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};
export const deleteConversation = async (req, res) => {
    const userId = req.user.userId;
    const { id } = req.params;
    try {
        const conversation = await prisma.conversation.findFirst({
            where: {
                id,
                userId,
            },
        });
        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }
        await prisma.conversation.update({
            where: { id: id },
            data: { deletedAt: new Date() },
        });
        return res.json({ success: true });
    }
    catch (error) {
        console.error('Error deleting conversation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};
//# sourceMappingURL=conversation.js.map