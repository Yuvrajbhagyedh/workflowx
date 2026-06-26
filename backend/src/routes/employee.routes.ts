import { Router } from 'express';
import { employeeController } from '../controllers/employee.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validate } from '../middlewares/validate';
import { photoUpload } from '../middlewares/upload';
import {
  createEmployeeValidator,
  listEmployeesValidator,
  setSkillsValidator,
  updateEmployeeValidator,
  updateSalaryValidator,
} from '../validators/employee.validator';

const router = Router();

router.use(authenticate);

router.get('/', listEmployeesValidator, validate, employeeController.list);
router.get('/:id', employeeController.getById);

router.post('/', authorize('ADMIN', 'HR'), createEmployeeValidator, validate, employeeController.create);
router.put('/:id', authorize('ADMIN', 'HR'), updateEmployeeValidator, validate, employeeController.update);
router.delete('/:id', authorize('ADMIN', 'HR'), employeeController.remove);

router.patch('/:id/deactivate', authorize('ADMIN', 'HR'), employeeController.deactivate);
router.patch('/:id/activate', authorize('ADMIN', 'HR'), employeeController.activate);

router.put('/:id/skills', authorize('ADMIN', 'HR'), setSkillsValidator, validate, employeeController.setSkills);
router.put('/:id/salary', authorize('ADMIN', 'HR'), updateSalaryValidator, validate, employeeController.updateSalary);

router.post('/:id/photo', authorize('ADMIN', 'HR'), photoUpload.single('photo'), employeeController.uploadPhoto);

export default router;
