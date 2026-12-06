import jwt from 'jsonwebtoken';
import { InvariantError } from '../exceptions/index.js';

const TokenManager = {
  // access token: dipakai di header Authorization, berlaku 3 jam
  generateAccessToken: (payload) => jwt.sign(payload, process.env.ACCESS_TOKEN_KEY, { expiresIn: '3h' }),

  // refresh token: dipakai untuk meminta access token baru, disimpan di database
  generateRefreshToken: (payload) => jwt.sign(payload, process.env.REFRESH_TOKEN_KEY),

  verifyRefreshToken: (refreshToken) => {
    try {
      return jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
    } catch {
      throw new InvariantError('Refresh token tidak valid');
    }
  },
};

export default TokenManager;
