import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validate } from '../middlewares/validate';
import { createTaskValidator, listTasksValidator, updateTaskValidator } from '../validators/task.validator';

const router = Router();

router.use(authenticate);

router.get('/', listTasksValidator, validate, taskController.list);
router.get('/:id', taskController.getById);

router.post('/', authorize('ADMIN', 'MANAGER'), createTaskValidator, validate, taskController.create);
router.put('/:id', updateTaskValidator, validate, taskController.update);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), taskController.remove);

export default router;
