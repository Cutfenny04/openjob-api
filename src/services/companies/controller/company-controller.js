import CompanyRepositories from '../repositories/company-repositories.js';
import { NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';
import { remember, deleteCache, deleteRelatedCache } from '../../cache/cache-service.js';

export const addCompany = async (req, res) => {
  const company = await CompanyRepositories.addCompany(req.validated, req.user.id);
  return response(res, 201, 'Company berhasil ditambahkan', { id: company.id });
};

export const getCompanies = async (req, res) => {
  const companies = await CompanyRepositories.getCompanies();
  return response(res, 200, 'Companies berhasil ditampilkan', { companies });
};

export const getCompanyById = async (req, res, next) => {
  const company = await remember(
    res,
    `company:${req.params.id}`,
    () => CompanyRepositories.getCompanyById(req.params.id),
  );

  if (!company) {
    return next(new NotFoundError('Company tidak ditemukan'));
  }

  return response(res, 200, 'Company berhasil ditampilkan', company);
};

export const editCompanyById = async (req, res, next) => {
  const company = await CompanyRepositories.editCompanyById(req.params.id, req.validated);

  if (!company) {
    return next(new NotFoundError('Company tidak ditemukan'));
  }

  await deleteCache(`company:${company.id}`);
  await deleteRelatedCache();

  return response(res, 200, 'Company berhasil diperbarui', { id: company.id });
};

export const deleteCompanyById = async (req, res, next) => {
  const company = await CompanyRepositories.deleteCompanyById(req.params.id);

  if (!company) {
    return next(new NotFoundError('Company tidak ditemukan'));
  }

  await deleteCache(`company:${company.id}`);
  await deleteRelatedCache();

  return response(res, 200, 'Company berhasil dihapus', { id: company.id });
};
