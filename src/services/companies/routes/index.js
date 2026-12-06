import express from 'express';
import {
  addCompany,
  getCompanies,
  getCompanyById,
  editCompanyById,
  deleteCompanyById,
} from '../controller/company-controller.js';
import auth from '../../../middlewares/auth.js';
import validate from '../../../middlewares/validate.js';
import { companyPayloadSchema } from '../validator/schema.js';

const router = express.Router();

// public
router.get('/companies', getCompanies);
router.get('/companies/:id', getCompanyById);

// protected: auth dipasang SEBELUM validate
router.post('/companies', auth, validate(companyPayloadSchema), addCompany);
router.put('/companies/:id', auth, validate(companyPayloadSchema), editCompanyById);
router.delete('/companies/:id', auth, deleteCompanyById);

export default router;
