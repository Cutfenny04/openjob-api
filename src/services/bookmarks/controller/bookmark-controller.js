import BookmarkRepositories from '../repositories/bookmark-repositories.js';
import JobRepositories from '../../jobs/repositories/job-repositories.js';
import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';
import { remember, deleteCache } from '../../cache/cache-service.js';

// user diambil dari access token (req.user), job diambil dari URL
export const addBookmark = async (req, res) => {
  const { id: userId } = req.user;
  const { jobId } = req.params;

  const job = await JobRepositories.getJobById(jobId);
  if (!job) throw new NotFoundError('Job tidak ditemukan');

  const isBookmarked = await BookmarkRepositories.isBookmarkExist(userId, jobId);
  if (isBookmarked) throw new InvariantError('Job sudah ada di bookmark');

  const bookmark = await BookmarkRepositories.addBookmark(userId, jobId);
  await deleteCache(`bookmarks:${userId}`);

  return response(res, 201, 'Bookmark berhasil ditambahkan', { id: bookmark.id });
};

export const getBookmarkById = async (req, res, next) => {
  const bookmark = await BookmarkRepositories.getBookmarkById(req.params.id, req.params.jobId);

  if (!bookmark) {
    return next(new NotFoundError('Bookmark tidak ditemukan'));
  }

  return response(res, 200, 'Bookmark berhasil ditampilkan', bookmark);
};

export const getBookmarks = async (req, res) => {
  const bookmarks = await remember(
    res,
    `bookmarks:${req.user.id}`,
    () => BookmarkRepositories.getBookmarksByUserId(req.user.id),
  );
  return response(res, 200, 'Bookmark berhasil ditampilkan', { bookmarks });
};

export const deleteBookmark = async (req, res, next) => {
  const bookmark = await BookmarkRepositories.deleteBookmark(req.user.id, req.params.jobId);

  if (!bookmark) {
    return next(new NotFoundError('Bookmark tidak ditemukan'));
  }

  await deleteCache(`bookmarks:${req.user.id}`);

  return response(res, 200, 'Bookmark berhasil dihapus', { id: bookmark.id });
};
