import { Router } from 'express';
import {
  renderBookingDetail,
  renderBookings,
  renderRealtimeServices,
  renderServices
} from '../controllers/views.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { bookingParamsSchema } from '../validations/bookings.validation.js';

const router = Router();

router.get('/', (req, res) => res.redirect('/services'));
router.get('/services', renderServices);
router.get('/realtime-services', renderRealtimeServices);
router.get('/bookings', renderBookings);
router.get('/bookings/:bid', validate({ params: bookingParamsSchema }), renderBookingDetail);

export default router;
