import { Router } from 'express';
import IgrejaController from '../controllers/igrejaController';

const router = Router();
const igrejaController = new IgrejaController();

router.get('/igrejas', igrejaController.getAllIgrejas.bind(igrejaController));
router.get('/igrejas/:id', igrejaController.getIgrejaById.bind(igrejaController));

export default router;