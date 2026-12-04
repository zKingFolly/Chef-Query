import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
import { uploadImage } from '../config/cloudinary.js';

export const uploadsRouter = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return callback(new ApiError('Choose a JPG, PNG or WebP photo.', { status: 400, code: 'INVALID_IMAGE' }));
    callback(null, true);
  },
});

function imageUpload(folder, maxEdge) {
  return [requireAuth, upload.single('file'), async (req, res) => {
    if (!req.file) throw new ApiError('Choose a JPG, PNG or WebP photo.', { status: 400, code: 'INVALID_IMAGE' });
    const result = await uploadImage(req.file.buffer, folder);
    const url = result.secure_url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${maxEdge},h_${maxEdge}/`);
    res.status(201).json({ url });
  }];
}

uploadsRouter.post('/recipe-image', ...imageUpload('recipes', 1000));
uploadsRouter.post('/avatar', ...imageUpload('avatars', 320));
uploadsRouter.use((error, _req, _res, next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') return next(new ApiError('That photo is over 8 MB. Choose a smaller one.', { status: 413, code: 'IMAGE_TOO_LARGE' }));
  next(error);
});
