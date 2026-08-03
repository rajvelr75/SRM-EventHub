import express from 'express';
import { getUsers, createUser, updateUser, deleteUser, resetSuperAdminPassword } from '../controllers/users.controller';
import { authenticate, authorizeSystemAdmin } from '../middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);
router.use(authorizeSystemAdmin); // All routes below require System Admin

router.get('/', getUsers);
router.post('/reset-password', resetSuperAdminPassword);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
