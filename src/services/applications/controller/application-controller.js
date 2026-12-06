import ApplicationRepositories from '../repositories/application-repositories.js';
import UserRepositories from '../../users/repositories/user-repositories.js';
import JobRepositories from '../../jobs/repositories/job-repositories.js';
import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';

export const addApplication = async (req, res) => {
  const { user_id, job_id, status } = req.validated;

  const user = await UserRepositories.getUserById(user_id);
  if (!user) throw new NotFoundError('User tidak ditemukan');

  const job = await JobRepositories.getJobById(job_id);
  if (!job) throw new NotFoundError('Job tidak ditemukan');

  // satu user hanya boleh melamar satu job sekali
  const isApplied = await ApplicationRepositories.isApplicationExist(user_id, job_id);
  if (isApplied) throw new InvariantError('Anda sudah melamar job ini');

  const application = await ApplicationRepositories.addApplication({ user_id, job_id, status });
  return response(res, 201, 'Lamaran berhasil dikirim', { id: application.id });
};

export const getApplications = async (req, res) => {
  const applications = await ApplicationRepositories.getApplications();
  return response(res, 200, 'Lamaran berhasil ditampilkan', { applications });
};

export const getApplicationById = async (req, res, next) => {
  const application = await ApplicationRepositories.getApplicationById(req.params.id);

  if (!application) {
    return next(new NotFoundError('Lamaran tidak ditemukan'));
  }

  return response(res, 200, 'Lamaran berhasil ditampilkan', application);
};

export const getApplicationsByUserId = async (req, res) => {
  const applications = await ApplicationRepositories.getApplicationsByUserId(req.params.userId);
  return response(res, 200, 'Lamaran berhasil ditampilkan', { applications });
};

export const getApplicationsByJobId = async (req, res) => {
  const applications = await ApplicationRepositories.getApplicationsByJobId(req.params.jobId);
  return response(res, 200, 'Lamaran berhasil ditampilkan', { applications });
};

export const editApplicationStatusById = async (req, res, next) => {
  const application = await ApplicationRepositories
    .editApplicationStatusById(req.params.id, req.validated.status);

  if (!application) {
    return next(new NotFoundError('Lamaran tidak ditemukan'));
  }

  return response(res, 200, 'Status lamaran berhasil diperbarui', { id: application.id });
};

export const deleteApplicationById = async (req, res, next) => {
  const application = await ApplicationRepositories.deleteApplicationById(req.params.id);

  if (!application) {
    return next(new NotFoundError('Lamaran tidak ditemukan'));
  }

  return response(res, 200, 'Lamaran berhasil dihapus', { id: application.id });
};
