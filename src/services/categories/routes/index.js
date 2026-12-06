import express from 'express';
import {
  addCategory,
  getCategories,
  getCategoryById,
  editCategoryById,
  deleteCategoryById,
} from '../controller/category-controller.js';
import auth from '../../../middlewares/auth.js';
import validate from '../../../middlewares/validate.js';
import { categoryPayloadSchema } from '../validator/schema.js';

const router = express.Router();

// public
router.get('/categories', getCategories);
router.get('/categories/:id', getCategoryById);

// protected
router.post('/categories', auth, validate(categoryPayloadSchema), addCategory);
router.put('/categories/:id', auth, validate(categoryPayloadSchema), editCategoryById);
router.delete('/categories/:id', auth, deleteCategoryById);

export default router;
