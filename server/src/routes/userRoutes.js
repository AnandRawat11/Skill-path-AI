import express from 'express';
import { getProfile, updateProfile, updatePassword } from '../controllers/userController.js';
import { syncStats } from '../controllers/statsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);
router.post('/sync-stats', protect, syncStats);

export default router;
