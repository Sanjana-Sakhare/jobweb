import express from 'express';
import {
  getAllUsers,
  deleteUser,
  getAllJobs,
  getAllApplications,
  adminDeleteJob,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/users').get(protect, admin, getAllUsers);
router.route('/users/:id').delete(protect, admin, deleteUser);

router.route('/jobs').get(protect, admin, getAllJobs);
router.route('/jobs/:id').delete(protect, admin, adminDeleteJob);

router.route('/applications').get(protect, admin, getAllApplications);

export default router;
