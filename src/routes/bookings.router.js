import { Router } from 'express';
import {
  addServiceToBooking,
  clearBooking,
  createBooking,
  deleteBooking,
  getBookingById,
  getBookings,
  removeServiceFromBooking,
  updateServiceQuantity
} from '../controllers/bookings.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  addServiceSchema,
  bookingParamsSchema,
  bookingServiceParamsSchema,
  createBookingSchema,
  updateQuantitySchema
} from '../validations/bookings.validation.js';

const router = Router();

router.post('/', validate({ body: createBookingSchema }), createBooking);
router.get('/', getBookings);
router.get('/:bid', validate({ params: bookingParamsSchema }), getBookingById);
router.delete('/:bid', validate({ params: bookingParamsSchema }), deleteBooking);

router.delete('/:bid/services', validate({ params: bookingParamsSchema }), clearBooking);
router.post(
  '/:bid/services/:sid',
  validate({ params: bookingServiceParamsSchema, body: addServiceSchema }),
  addServiceToBooking
);
router.put(
  '/:bid/services/:sid',
  validate({ params: bookingServiceParamsSchema, body: updateQuantitySchema }),
  updateServiceQuantity
);
router.delete(
  '/:bid/services/:sid',
  validate({ params: bookingServiceParamsSchema }),
  removeServiceFromBooking
);

export default router;
