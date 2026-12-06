import express from 'express';
import {
  addApplication,
  getApplications,
  getApplicationById,
  getApplicationsByUserId,
  getApplicationsByJobId,
  editApplicationStatusById,
  deleteApplicationById,
} from '../controller/application-controller.js';
import auth from '../../../middlewares/auth.js';
import validate from '../../../middlewares/validate.js';
import {
  applicationPayloadSchema,
  applicationStatusPayloadSchema,
} from '../validator/schema.js';

const router = express.Router();

// semua endpoint applications bersifat protected
router.post('/applications', auth, validate(applicationPayloadSchema), addApplication);
router.get('/applications', auth, getApplications);
router.get('/applications/user/:userId', auth, getApplicationsByUserId);
router.get('/applications/job/:jobId', auth, getApplicationsByJobId);
router.get('/applications/:id', auth, getApplicationById);
router.put('/applications/:id', auth, validate(applicationStatusPayloadSchema), editApplicationStatusById);
router.delete('/applications/:id', auth, deleteApplicationById);

export default router;
