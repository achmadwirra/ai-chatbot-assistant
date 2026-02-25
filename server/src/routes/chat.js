import { Router } from 'express';
import { streamChat } from '../controllers/chat.js';
import { authenticate } from '../middlewares/auth.js';
const router = Router();
router.post('/stream', authenticate, streamChat);
export default router;
//# sourceMappingURL=chat.js.map