import JobRepositories from '../repositories/job-repositories.js';
import CompanyRepositories from '../../companies/repositories/company-repositories.js';
import CategoryRepositories from '../../categories/repositories/category-repositories.js';
import { NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';
import { deleteRelatedCache } from '../../cache/cache-service.js';

// pastikan company & category yang dirujuk benar-benar ada,
// supaya tidak muncul error foreign key (500) dari database
const verifyReferences = async ({ company_id, category_id }) => {
  const company = await CompanyRepositories.getCompanyById(company_id);
  if (!company) throw new NotFoundError('Company tidak ditemukan');

  const category = await CategoryRepositories.getCategoryById(category_id);
  if (!category) throw new NotFoundError('Category tidak ditemukan');
};

export const addJob = async (req, res) => {
  await verifyReferences(req.validated);
  const job = await JobRepositories.addJob(req.validated);
  return response(res, 201, 'Job berhasil ditambahkan', { id: job.id });
};

export const getJobs = async (req, res) => {
  const { title, 'company-name': companyName } = req.validated;
  const jobs = await JobRepositories.getJobs({ title, companyName });
  return response(res, 200, 'Jobs berhasil ditampilkan', { jobs });
};

export const getJobById = async (req, res, next) => {
  const job = await JobRepositories.getJobById(req.params.id);

  if (!job) {
    return next(new NotFoundError('Job tidak ditemukan'));
  }

  return response(res, 200, 'Job berhasil ditampilkan', job);
};

export const getJobsByCompanyId = async (req, res) => {
  const jobs = await JobRepositories.getJobsByCompanyId(req.params.companyId);
  return response(res, 200, 'Jobs berhasil ditampilkan', { jobs });
};

export const getJobsByCategoryId = async (req, res) => {
  const jobs = await JobRepositories.getJobsByCategoryId(req.params.categoryId);
  return response(res, 200, 'Jobs berhasil ditampilkan', { jobs });
};

export const editJobById = async (req, res, next) => {
  await verifyReferences(req.validated);
  const job = await JobRepositories.editJobById(req.params.id, req.validated);

  if (!job) {
    return next(new NotFoundError('Job tidak ditemukan'));
  }

  await deleteRelatedCache();

  return response(res, 200, 'Job berhasil diperbarui', { id: job.id });
};

export const deleteJobById = async (req, res, next) => {
  const job = await JobRepositories.deleteJobById(req.params.id);

  if (!job) {
    return next(new NotFoundError('Job tidak ditemukan'));
  }

  await deleteRelatedCache();

  return response(res, 200, 'Job berhasil dihapus', { id: job.id });
};
