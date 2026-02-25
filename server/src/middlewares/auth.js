import { verifyToken } from '../utils/jwt.js';
export const authenticate = (req, res, next) => {
    const token = req.cookies.accessToken;
    if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
    }
    try {
        const payload = verifyToken(token);
        req.user = payload;
        next();
    }
    catch (error) {
        return res.status(401).json({ message: 'Invalid or expired access token' });
    }
};
//# sourceMappingURL=auth.js.map