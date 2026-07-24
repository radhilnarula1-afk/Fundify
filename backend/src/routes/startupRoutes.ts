import { Router } from 'express';
import { StartupController } from '../controllers/startupController.js';

const router = Router();

router.get('/', StartupController.getAll);
router.get('/mine', StartupController.getMine);
router.get('/:id', StartupController.getById);
router.post('/', StartupController.create);
router.put('/:id', StartupController.update);
router.post('/:id/publish', StartupController.togglePublish);

export default router;
