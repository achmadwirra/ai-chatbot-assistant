import jwt from 'jsonwebtoken';
import { env } from '../env.js';
export const signAccessToken = (payload) => {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: '15m',
    });
};
export const signRefreshToken = (payload) => {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: '7d',
    });
};
export const verifyToken = (token) => {
    return jwt.verify(token, env.JWT_SECRET);
};
//# sourceMappingURL=jwt.js.map