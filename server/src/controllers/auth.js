import bcrypt from 'bcryptjs';
import prisma from '../prisma.js';
import { signAccessToken, signRefreshToken, verifyToken } from '../utils/jwt.js';
import { env } from '../env.js';
const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
};
export const register = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await prisma.user.create({
            data: {
                email,
                passwordHash,
            },
        });
        return res.status(201).json({
            user: {
                id: user.id,
                email: user.email,
            },
        });
    }
    catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};
export const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const accessToken = signAccessToken({ userId: user.id });
        const refreshToken = signRefreshToken({ userId: user.id });
        res.cookie('accessToken', accessToken, {
            ...COOKIE_OPTIONS,
            maxAge: 15 * 60 * 1000,
        });
        res.cookie('refreshToken', refreshToken, {
            ...COOKIE_OPTIONS,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        return res.json({
            user: {
                id: user.id,
                email: user.email,
            },
        });
    }
    catch (error) {
        return res.status(500).json({ message: 'Internal server error' });
    }
};
export const refresh = async (req, res) => {
    const token = req.cookies.refreshToken;
    if (!token) {
        return res.status(401).json({ message: 'Refresh token required' });
    }
    try {
        const payload = verifyToken(token);
        const user = await prisma.user.findUnique({ where: { id: payload.userId } });
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }
        const accessToken = signAccessToken({ userId: user.id });
        const refreshToken = signRefreshToken({ userId: user.id });
        res.cookie('accessToken', accessToken, {
            ...COOKIE_OPTIONS,
            maxAge: 15 * 60 * 1000,
        });
        res.cookie('refreshToken', refreshToken, {
            ...COOKIE_OPTIONS,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        return res.json({
            user: {
                id: user.id,
                email: user.email,
            },
        });
    }
    catch (error) {
        return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
};
export const logout = async (req, res) => {
    res.clearCookie('accessToken', COOKIE_OPTIONS);
    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    return res.json({ message: 'Logged out successfully' });
};
//# sourceMappingURL=auth.js.map