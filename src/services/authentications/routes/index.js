import express from 'express';
import { login, refreshAccessToken, logout } from '../controller/authentication-controller.js';
import auth from '../../../middlewares/auth.js';
import validate from '../../../middlewares/validate.js';
import { loginPayloadSchema, refreshTokenPayloadSchema } from '../validator/schema.js';

const router = express.Router();

// public: login & refresh token
router.post('/authentications', validate(loginPayloadSchema), login);
router.put('/authentications', validate(refreshTokenPayloadSchema), refreshAccessToken);

// protected: logout hanya untuk user yang sudah login
router.delete('/authentications', auth, validate(refreshTokenPayloadSchema), logout);

export default router;
