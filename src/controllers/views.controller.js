import { bookingsService } from '../services/bookings.service.js';
import { servicesService } from '../services/services.service.js';

export const renderServices = async (req, res) => {
  const services = await servicesService.getAllServices();
  res.render('services', { title: 'Servicios', services });
};

export const renderRealtimeServices = async (req, res) => {
  const services = await servicesService.getAllServices();
  res.render('realtime-services', { title: 'Servicios en vivo', services });
};

export const renderBookings = async (req, res) => {
  const bookings = await bookingsService.getBookingsWithServices();
  res.render('bookings', { title: 'Reservas', bookings });
};

export const renderBookingDetail = async (req, res) => {
  const booking = await bookingsService.getBookingById(res.locals.validated.params.bid);
  res.render('booking-detail', { title: `Reserva de ${booking.clientName}`, booking });
};
