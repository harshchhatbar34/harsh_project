import { Router } from 'express';
import { refreshAccessToken } from '../controllers/auth.controllers.js';
import { validation } from '../middlewares/validate.middleware.js';
import {refreshAccessTokenValidation} from '../validators/auth.validator.js'

const router = Router();

router.post('/refreshAccessToken', validation(refreshAccessTokenValidation), refreshAccessToken)

export default router