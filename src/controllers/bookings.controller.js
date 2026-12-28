import { bookingsService } from '../services/bookings.service.js';

export const getBookings = async (req, res) => {
  const bookings = await bookingsService.getBookings();
  res.json({ status: 'success', payload: bookings });
};

export const getBookingById = async (req, res) => {
  const booking = await bookingsService.getBookingById(res.locals.validated.params.bid);
  res.json({ status: 'success', payload: booking });
};

export const createBooking = async (req, res) => {
  const booking = await bookingsService.createBooking(res.locals.validated.body);
  res.status(201).json({ status: 'success', payload: booking });
};

export const addServiceToBooking = async (req, res) => {
  const { params, body } = res.locals.validated;
  const booking = await bookingsService.addServiceToBooking(params.bid, params.sid, body.quantity);
  res.json({ status: 'success', payload: booking });
};

export const updateServiceQuantity = async (req, res) => {
  const { params, body } = res.locals.validated;
  const booking = await bookingsService.updateServiceQuantity(params.bid, params.sid, body.quantity);
  res.json({ status: 'success', payload: booking });
};

export const removeServiceFromBooking = async (req, res) => {
  const { bid, sid } = res.locals.validated.params;
  const booking = await bookingsService.removeServiceFromBooking(bid, sid);
  res.json({ status: 'success', payload: booking });
};

export const clearBooking = async (req, res) => {
  const booking = await bookingsService.clearBooking(res.locals.validated.params.bid);
  res.json({ status: 'success', payload: booking });
};

export const deleteBooking = async (req, res) => {
  const booking = await bookingsService.deleteBooking(res.locals.validated.params.bid);
  res.json({ status: 'success', payload: booking });
};
