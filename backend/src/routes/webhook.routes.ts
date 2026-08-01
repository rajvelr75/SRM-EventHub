import { Router } from 'express';
import { handleGoogleSheetsWebhook } from '../controllers/webhook.controller';

const router = Router();

// Webhook endpoint (unprotected, as it receives pings from Google Apps Script)
router.post('/sheets', handleGoogleSheetsWebhook);

export default router;
