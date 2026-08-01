import { Router } from 'express';
import { upload, uploadExcel, confirmImport } from '../controllers/import.controller';
import { authenticate, authorizeAdmin } from '../middlewares/auth.middleware';

const router = Router();

// Only Admins can upload and import
router.post('/upload', authenticate, authorizeAdmin, upload.single('file'), uploadExcel);
router.post('/confirm', authenticate, authorizeAdmin, confirmImport);

export default router;
