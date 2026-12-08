import express from 'express'
import { deleteThumbnail, generateThumbnail } from '../controllers/ThumbnailController.js';
import protect from '../middlewares/auth.js';
import { generateLimiter } from '../configs/rateLimits.js';

const ThumbnailRouter = express.Router();

ThumbnailRouter.post('/generate',protect,generateLimiter,generateThumbnail)
ThumbnailRouter.delete('/delete/:id',protect,deleteThumbnail)

export default ThumbnailRouter
