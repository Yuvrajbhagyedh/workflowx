import { Router } from 'express';
import { projectController } from '../controllers/project.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validate } from '../middlewares/validate';
import {
  addMembersValidator,
  createProjectValidator,
  listProjectsValidator,
  updateProjectValidator,
} from '../validators/project.validator';

const router = Router();

router.use(authenticate);

router.get('/', listProjectsValidator, validate, projectController.list);
router.get('/:id', projectController.getById);

router.post('/', authorize('ADMIN', 'MANAGER'), createProjectValidator, validate, projectController.create);
router.put('/:id', authorize('ADMIN', 'MANAGER'), updateProjectValidator, validate, projectController.update);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), projectController.remove);

router.post(
  '/:id/members',
  authorize('ADMIN', 'MANAGER'),
  addMembersValidator,
  validate,
  projectController.addMembers
);
router.delete('/:id/members/:employeeId', authorize('ADMIN', 'MANAGER'), projectController.removeMember);

export default router;
