import response from '../utils/response.js';
import { ClientError } from '../exceptions/index.js';

const ErrorHandler = (err, req, res, next) => {
  // Handle ClientError and its subclasses (InvariantError, NotFoundError)
  if (err instanceof ClientError) {
    return response(res, err.statusCode, err.message, null);
  }
  // Handle error dari multer (mis. ukuran berkas lebih dari 5 MB)
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran berkas maksimal 5 MB' : err.message;
    return response(res, 400, message, null);
  }
  // Handle Joi validation errors
  if (err.isJoi) {
    return response(res, 400, err.details[0].message, null);
  }
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';
  console.error('Unhandled error:', err);
  return response(res, status, message, null);
};

export default ErrorHandler;