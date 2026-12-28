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

const router = Router();

router.post('/', createBooking);
router.get('/', getBookings);
router.get('/:bid', getBookingById);
router.delete('/:bid', deleteBooking);

router.delete('/:bid/services', clearBooking);
router.post('/:bid/services/:sid', addServiceToBooking);
router.put('/:bid/services/:sid', updateServiceQuantity);
router.delete('/:bid/services/:sid', removeServiceFromBooking);

export default router;
