import { Router } from 'express';
import { register, login, refresh, logout } from '../controllers/auth.js';
import { authRateLimiter } from '../middlewares/rateLimit.js';
const router = Router();
router.use(authRateLimiter);
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
export default router;
//# sourceMappingURL=auth.js.map