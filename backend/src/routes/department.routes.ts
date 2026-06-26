import { Router } from 'express';
import { departmentController } from '../controllers/department.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { body } from 'express-validator';
import { validate } from '../middlewares/validate';

const router = Router();

router.use(authenticate);

router.get('/', departmentController.list);
router.get('/:id', departmentController.getById);

router.post(
  '/',
  authorize('ADMIN', 'HR'),
  [body('name').trim().notEmpty().withMessage('Department name is required')],
  validate,
  departmentController.create
);
router.put('/:id', authorize('ADMIN', 'HR'), departmentController.update);
router.delete('/:id', authorize('ADMIN', 'HR'), departmentController.remove);

export default router;
