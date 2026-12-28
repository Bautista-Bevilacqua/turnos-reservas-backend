import { bookingsService } from '../services/bookings.service.js';

export const getBookings = async (req, res) => {
  const bookings = await bookingsService.getBookings();
  res.json({ status: 'success', payload: bookings });
};

export const getBookingById = async (req, res) => {
  const booking = await bookingsService.getBookingById(req.params.bid);
  res.json({ status: 'success', payload: booking });
};

export const createBooking = async (req, res) => {
  const booking = await bookingsService.createBooking(req.body);
  res.status(201).json({ status: 'success', payload: booking });
};

export const addServiceToBooking = async (req, res) => {
  const { bid, sid } = req.params;
  const booking = await bookingsService.addServiceToBooking(bid, sid, req.body?.quantity ?? 1);
  res.json({ status: 'success', payload: booking });
};

export const updateServiceQuantity = async (req, res) => {
  const { bid, sid } = req.params;
  const booking = await bookingsService.updateServiceQuantity(bid, sid, req.body.quantity);
  res.json({ status: 'success', payload: booking });
};

export const removeServiceFromBooking = async (req, res) => {
  const { bid, sid } = req.params;
  const booking = await bookingsService.removeServiceFromBooking(bid, sid);
  res.json({ status: 'success', payload: booking });
};

export const clearBooking = async (req, res) => {
  const booking = await bookingsService.clearBooking(req.params.bid);
  res.json({ status: 'success', payload: booking });
};

export const deleteBooking = async (req, res) => {
  const booking = await bookingsService.deleteBooking(req.params.bid);
  res.json({ status: 'success', payload: booking });
};
