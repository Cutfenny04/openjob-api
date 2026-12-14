import CategoryRepositories from '../repositories/category-repositories.js';
import { NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';
import { deleteRelatedCache } from '../../cache/cache-service.js';

export const addCategory = async (req, res) => {
  const category = await CategoryRepositories.addCategory(req.validated);
  return response(res, 201, 'Category berhasil ditambahkan', { id: category.id });
};

export const getCategories = async (req, res) => {
  const categories = await CategoryRepositories.getCategories();
  return response(res, 200, 'Categories berhasil ditampilkan', { categories });
};

export const getCategoryById = async (req, res, next) => {
  const category = await CategoryRepositories.getCategoryById(req.params.id);

  if (!category) {
    return next(new NotFoundError('Category tidak ditemukan'));
  }

  return response(res, 200, 'Category berhasil ditampilkan', category);
};

export const editCategoryById = async (req, res, next) => {
  const category = await CategoryRepositories.editCategoryById(req.params.id, req.validated);

  if (!category) {
    return next(new NotFoundError('Category tidak ditemukan'));
  }

  return response(res, 200, 'Category berhasil diperbarui', { id: category.id });
};

export const deleteCategoryById = async (req, res, next) => {
  const category = await CategoryRepositories.deleteCategoryById(req.params.id);

  if (!category) {
    return next(new NotFoundError('Category tidak ditemukan'));
  }

  await deleteRelatedCache();

  return response(res, 200, 'Category berhasil dihapus', { id: category.id });
};
