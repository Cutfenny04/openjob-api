import express from 'express';
import { login, refreshAccessToken, logout } from '../controller/authentication-controller.js';
import validate from '../../../middlewares/validate.js';
import { loginPayloadSchema, refreshTokenPayloadSchema } from '../validator/schema.js';

const router = express.Router();

router.post('/authentications', validate(loginPayloadSchema), login);
router.put('/authentications', validate(refreshTokenPayloadSchema), refreshAccessToken);
router.delete('/authentications', validate(refreshTokenPayloadSchema), logout);

export default router;
