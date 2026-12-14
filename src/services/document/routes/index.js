
import express from 'express';
import auth from '../../../middlewares/auth.js';
import upload from '../../../middlewares/upload.js';

import {
  addDocument,
  getDocuments,
  getDocumentById,
  deleteDocumentById,
} from '../controller/document-controller.js';

const router = express.Router();

// Upload dokumen
router.post(
  '/documents',
  auth,
  upload.single('document'),
  addDocument
);

// Menampilkan semua dokumen
router.get(
  '/documents',
  getDocuments
);

router.get('/documents/:id', getDocumentById);
router.delete('/documents/:id', auth, deleteDocumentById);

export default router;
