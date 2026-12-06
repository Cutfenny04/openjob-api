import express from 'express';
import { addUser, getUserById } from '../controller/user-controller.js';
import validate from '../../../middlewares/validate.js';
import { userPayloadSchema } from '../validator/schema.js';

const router = express.Router();

router.post('/users', validate(userPayloadSchema), addUser);
router.get('/users/:id', getUserById);

export default router;
