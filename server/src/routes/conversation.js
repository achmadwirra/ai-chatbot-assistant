import { Router } from 'express';
import { getConversations, getConversation, deleteConversation } from '../controllers/conversation.js';
import { authenticate } from '../middlewares/auth.js';
const router = Router();
router.get('/', authenticate, getConversations);
router.get('/:id', authenticate, getConversation);
router.delete('/:id', authenticate, deleteConversation);
export default router;
//# sourceMappingURL=conversation.js.map