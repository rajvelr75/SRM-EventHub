import { Router } from 'express';
import { getAllEvents, createEvent, updateEvent, deleteEvent, bulkDeleteEvents } from '../controllers/events.controller';
import { authenticate, authorizeAdmin } from '../middlewares/auth.middleware';

const router = Router();

// All users can view events
router.get('/', authenticate, getAllEvents);

// Only admins can modify events
router.post('/', authenticate, authorizeAdmin, createEvent);
router.post('/bulk-delete', authenticate, authorizeAdmin, bulkDeleteEvents);
router.put('/:id', authenticate, authorizeAdmin, updateEvent);
router.delete('/:id', authenticate, authorizeAdmin, deleteEvent);

export default router;
