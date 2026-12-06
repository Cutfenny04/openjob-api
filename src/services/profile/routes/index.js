import express from 'express';
import {
  getProfile,
  getProfileApplications,
  getProfileBookmarks,
} from '../controller/profile-controller.js';
import auth from '../../../middlewares/auth.js';

const router = express.Router();

router.get('/profile', auth, getProfile);
router.get('/profile/applications', auth, getProfileApplications);
router.get('/profile/bookmarks', auth, getProfileBookmarks);

export default router;
