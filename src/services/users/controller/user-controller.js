import bcrypt from 'bcrypt';
import UserRepositories from '../repositories/user-repositories.js';
import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';
import { remember } from '../../cache/cache-service.js';

export const addUser = async (req, res, next) => {
  const { name, email, password, role } = req.validated;

  const existingUser = await UserRepositories.getUserByEmail(email);
  if (existingUser) {
    return next(new InvariantError('Email sudah digunakan'));
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await UserRepositories.addUser({ name, email, password: hashedPassword, role });

  return response(res, 201, 'User berhasil ditambahkan', { id: user.id });
};

export const getUserById = async (req, res, next) => {
  const { id } = req.params;
  const user = await remember(res, `user:${id}`, () => UserRepositories.getUserById(id));

  if (!user) {
    return next(new NotFoundError('User tidak ditemukan'));
  }

  return response(res, 200, 'User berhasil ditampilkan', user);
};
