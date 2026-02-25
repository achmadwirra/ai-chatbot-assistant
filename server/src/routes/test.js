import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ cookies: req.cookies }));
export default router;
//# sourceMappingURL=test.js.map