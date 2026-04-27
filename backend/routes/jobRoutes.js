import express from 'express';
import { getJobs, getJobById, createJob, deleteJob } from '../controllers/jobController.js';
import { protect, recruiter } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getJobs).post(protect, recruiter, createJob);
router.route('/:id').get(getJobById).delete(protect, recruiter, deleteJob);

export default router;
