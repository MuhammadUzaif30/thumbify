import express from 'express'
import { deleteThumbnail, generateThumbnail } from '../controllers/ThumbnailController.js';
import protect from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { generateLimiter } from '../configs/rateLimits.js';
import { generateThumbnailSchema, idParamSchema } from '../validation/schemas.js';

const ThumbnailRouter = express.Router();

ThumbnailRouter.post('/generate',protect,generateLimiter,validate(generateThumbnailSchema),generateThumbnail)
ThumbnailRouter.delete('/delete/:id',protect,validate(idParamSchema,'params'),deleteThumbnail)

export default ThumbnailRouter
