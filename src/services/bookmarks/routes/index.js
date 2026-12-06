import express from 'express';
import {
  addBookmark,
  getBookmarkById,
  getBookmarks,
  deleteBookmark,
} from '../controller/bookmark-controller.js';
import auth from '../../../middlewares/auth.js';

const router = express.Router();

// tidak ada validate(): request bookmark tidak membawa body
router.post('/jobs/:jobId/bookmark', auth, addBookmark);
router.get('/jobs/:jobId/bookmark/:id', auth, getBookmarkById);
router.delete('/jobs/:jobId/bookmark', auth, deleteBookmark);
router.get('/bookmarks', auth, getBookmarks);

export default router;
