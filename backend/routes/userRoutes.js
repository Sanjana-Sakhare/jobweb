import express from 'express';
import {
  updateUserProfile,
  getUserProfile,
  toggleSavedJob,
  getSavedJobs,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/profile')
   .get(protect, getUserProfile)
   .put(protect, updateUserProfile);

router.route('/saved-jobs')
   .get(protect, getSavedJobs);
   
router.route('/saved-jobs/:id')
   .post(protect, toggleSavedJob);

export default router;
