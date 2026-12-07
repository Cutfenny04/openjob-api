import bcrypt from 'bcrypt';
import UserRepositories from '../../users/repositories/user-repositories.js';
import AuthenticationRepositories from '../repositories/authentication-repositories.js';
import TokenManager from '../../../security/token-manager.js';
import { AuthenticationError, InvariantError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';

// POST /authentications -> login
export const login = async (req, res, next) => {
  const { email, password } = req.validated;

  const user = await UserRepositories.getUserByEmail(email);
  if (!user) {
    return next(new AuthenticationError('Kredensial yang Anda berikan salah'));
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    return next(new AuthenticationError('Kredensial yang Anda berikan salah'));
  }

  const accessToken = TokenManager.generateAccessToken({ id: user.id });
  const refreshToken = TokenManager.generateRefreshToken({ id: user.id });

  await AuthenticationRepositories.addRefreshToken(refreshToken, user.id);

  return response(res, 200, 'Login berhasil', { accessToken, refreshToken });
};

// PUT /authentications -> minta access token baru
export const refreshAccessToken = async (req, res, next) => {
  const { refreshToken } = req.validated;

  const isExist = await AuthenticationRepositories.isRefreshTokenExist(refreshToken);
  if (!isExist) {
    return next(new InvariantError('Refresh token tidak valid'));
  }

  const { id } = TokenManager.verifyRefreshToken(refreshToken);
  const accessToken = TokenManager.generateAccessToken({ id });

  return response(res, 200, 'Access token berhasil diperbarui', { accessToken });
};

// DELETE /authentications -> logout
export const logout = async (req, res, next) => {
  const { refreshToken } = req.validated;

  const isExist = await AuthenticationRepositories.isRefreshTokenExist(refreshToken);
  if (!isExist) {
    return next(new InvariantError('Refresh token tidak valid'));
  }

  await AuthenticationRepositories.deleteRefreshToken(refreshToken);

  return response(res, 200, 'Logout berhasil', null);
};
