import UserRepositories from '../../users/repositories/user-repositories.js';
import ApplicationRepositories from '../../applications/repositories/application-repositories.js';
import BookmarkRepositories from '../../bookmarks/repositories/bookmark-repositories.js';
import { NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';

// semua fungsi di sini memakai req.user.id (dari access token), bukan id dari URL

export const getProfile = async (req, res, next) => {
  const user = await UserRepositories.getUserById(req.user.id);

  if (!user) {
    return next(new NotFoundError('User tidak ditemukan'));
  }

  return response(res, 200, 'Profile berhasil ditampilkan', user);
};

export const getProfileApplications = async (req, res) => {
  const applications = await ApplicationRepositories.getApplicationsByUserId(req.user.id);
  return response(res, 200, 'Lamaran Anda berhasil ditampilkan', { applications });
};

export const getProfileBookmarks = async (req, res) => {
  const bookmarks = await BookmarkRepositories.getBookmarksByUserId(req.user.id);
  return response(res, 200, 'Bookmark Anda berhasil ditampilkan', { bookmarks });
};
