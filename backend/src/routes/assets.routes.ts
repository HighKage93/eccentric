import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import {
  uploadAsset,
  getAssets,
  getAsset,
  downloadAsset,
  previewAsset,
  removeAsset,
} from '../controllers/assets.controller';

const router = Router();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.use(authMiddleware as any);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.post('/upload', upload.single('file'), uploadAsset as any);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/', getAssets as any);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/:id', getAsset as any);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/:id/preview', previewAsset as any);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.get('/:id/download', downloadAsset as any);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
router.delete('/:id', removeAsset as any);

export default router;
