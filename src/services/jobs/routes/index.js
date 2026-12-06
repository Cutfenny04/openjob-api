import express from 'express';
import {
  addJob,
  getJobs,
  getJobById,
  getJobsByCompanyId,
  getJobsByCategoryId,
  editJobById,
  deleteJobById,
} from '../controller/job-controller.js';
import auth from '../../../middlewares/auth.js';
import validate, { validateQuery } from '../../../middlewares/validate.js';
import { jobPayloadSchema, jobQuerySchema } from '../validator/schema.js';

const router = express.Router();

// public
router.get('/jobs', validateQuery(jobQuerySchema), getJobs);
router.get('/jobs/company/:companyId', getJobsByCompanyId);
router.get('/jobs/category/:categoryId', getJobsByCategoryId);
router.get('/jobs/:id', getJobById);

// protected
router.post('/jobs', auth, validate(jobPayloadSchema), addJob);
router.put('/jobs/:id', auth, validate(jobPayloadSchema), editJobById);
router.delete('/jobs/:id', auth, deleteJobById);

export default router;
