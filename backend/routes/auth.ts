import { Router } from 'express';
import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { authenticateRefreshToken } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

const generateAccessToken = (user: { id: string; email: string }) => {
  return jwt.sign(user, process.env.JWT_ACCESS_SECRET!, { expiresIn: '15m' });
};

const generateRefreshToken = (user: { id: string }) => {
  return jwt.sign(user, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });
};

// Register
router.post('/register', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    const accessToken = generateAccessToken({ id: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ id: user.id });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    res.status(201).json({ accessToken, refreshToken });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const accessToken = generateAccessToken({ id: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ id: user.id });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    res.json({ accessToken, refreshToken });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Refresh
router.post('/refresh', authenticateRefreshToken, async (req: Request, res: Response) => {
  const user = (req as any).user;
  const accessToken = generateAccessToken({ id: user.id, email: user.email });
  res.json({ accessToken });
});

// Logout
router.post('/logout', authenticateRefreshToken, async (req: Request, res: Response) => {
  const user = (req as any).user;
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: null },
  });
  res.json({ message: 'Logged out' });
});

export default router;