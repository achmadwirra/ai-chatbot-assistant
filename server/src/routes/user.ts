import { Router } from 'express';
import type { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../prisma.js';
import { authenticate, type AuthRequest } from '../middlewares/auth.js';

const router = Router();

/**
 * GET /api/user/me
 * Returns the currently authenticated user's information
 */
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'User ID not found in session' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    console.error('Error fetching user:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * PATCH /api/user/settings
 * Updates user settings (name or password)
 */
router.patch('/settings', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { name, currentPassword, newPassword } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'User ID not found in session' });
    }

    // Handle name update
    if (name !== undefined) {
      await prisma.user.update({
        where: { id: userId },
        data: { name },
      });
      return res.json({ message: 'Settings updated successfully' });
    }

    // Handle password update
    if (currentPassword && newPassword) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Invalid current password' });
      }

      if (currentPassword === newPassword) {
        return res.status(400).json({ message: 'New password cannot be the same as current password' });
      }

      const passwordHash = await bcrypt.hash(newPassword, 12);
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      });

      return res.json({ message: 'Password updated successfully' });
    }

    return res.status(400).json({ message: 'No valid update fields provided' });
  } catch (error) {
    console.error('Error updating settings:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
