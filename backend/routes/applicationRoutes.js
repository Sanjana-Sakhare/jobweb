import express from 'express';
import {
  applyForJob,
  getMyApplications,
  getApplicants,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect, recruiter } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/myapplications', protect, getMyApplications);
router.post('/:jobId', protect, applyForJob);

// Recruiter routes
router.get('/applicants', protect, recruiter, getApplicants);
router.put('/:id/status', protect, recruiter, updateApplicationStatus);

export default router;
