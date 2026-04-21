import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as authController from '../controllers/authController.js';
import * as statsController from '../controllers/statsController.js';
import {
  createLink,
  getLinks,
  getLinkById,
  updateLink,
  deleteLink,
  getLinkAnalytics,
} from '../controllers/linksController.js';

const router = Router();

// Public routes
router.post('/auth/login', authController.login);

// Protected routes
router.get('/auth/me', authenticate, authController.me);
router.get('/stats/dashboard', authenticate, statsController.getDashboardStats);

router.post('/links', authenticate, createLink);
router.get('/links', authenticate, getLinks);
router.get('/links/:id', authenticate, getLinkById);
router.put('/links/:id', authenticate, updateLink);
router.delete('/links/:id', authenticate, deleteLink);
router.get('/links/:id/analytics', authenticate, getLinkAnalytics);

export default router;
