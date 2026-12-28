import { Router } from 'express';
import {
  createService,
  deleteService,
  getServiceById,
  getServices,
  updateService
} from '../controllers/services.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createServiceSchema,
  listServicesQuerySchema,
  serviceParamsSchema,
  updateServiceSchema
} from '../validations/services.validation.js';

const router = Router();

router.get('/', validate({ query: listServicesQuerySchema }), getServices);
router.get('/:sid', validate({ params: serviceParamsSchema }), getServiceById);
router.post('/', validate({ body: createServiceSchema }), createService);
router.put('/:sid', validate({ params: serviceParamsSchema, body: updateServiceSchema }), updateService);
router.delete('/:sid', validate({ params: serviceParamsSchema }), deleteService);

export default router;
