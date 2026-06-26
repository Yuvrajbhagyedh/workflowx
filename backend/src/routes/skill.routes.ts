import { Router } from 'express';
import { skillController } from '../controllers/skill.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { body } from 'express-validator';
import { validate } from '../middlewares/validate';

const router = Router();

router.use(authenticate);

router.get('/', skillController.list);
router.post(
  '/',
  authorize('ADMIN', 'HR'),
  [body('name').trim().notEmpty().withMessage('Skill name is required')],
  validate,
  skillController.create
);

export default router;
