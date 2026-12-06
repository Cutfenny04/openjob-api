import jwt from 'jsonwebtoken';
import { AuthenticationError } from '../exceptions/index.js';

const auth = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AuthenticationError('Anda harus login terlebih dahulu'));
  }

  const token = header.split(' ')[1];

  try {
    const { id } = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);
    req.user = { id };
    return next();
  } catch {
    return next(new AuthenticationError('Access token tidak valid'));
  }
};

export default auth;
