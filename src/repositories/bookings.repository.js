import { bookingsDao } from '../dao/bookings.dao.js';

export const bookingsRepository = {
  getAll: () => bookingsDao.find(),
  getAllWithServices: () => bookingsDao.findPopulated(),
  getById: (id) => bookingsDao.findById(id),
  getByIdWithServices: (id) => bookingsDao.findByIdPopulated(id),
  create: (data) => bookingsDao.create(data),
  delete: (id) => bookingsDao.deleteById(id),

  // Agrega el servicio solo si la reserva todavía no lo tiene. Si ya lo tiene, devuelve null.
  addService: (bookingId, serviceId, quantity) =>
    bookingsDao.updateOne(
      { _id: bookingId, 'services.service': { $ne: serviceId } },
      { $push: { services: { service: serviceId, quantity } } }
    ),

  // Suma a la cantidad actual. Devuelve null si la reserva no tiene ese servicio.
  incrementServiceQuantity: (bookingId, serviceId, quantity) =>
    bookingsDao.updateOne(
      { _id: bookingId, 'services.service': serviceId },
      { $inc: { 'services.$.quantity': quantity } }
    ),

  // Reemplaza la cantidad. Devuelve null si la reserva no tiene ese servicio.
  setServiceQuantity: (bookingId, serviceId, quantity) =>
    bookingsDao.updateOne(
      { _id: bookingId, 'services.service': serviceId },
      { $set: { 'services.$.quantity': quantity } }
    ),

  // Quita el servicio. Devuelve null si la reserva no lo tiene.
  removeService: (bookingId, serviceId) =>
    bookingsDao.updateOne(
      { _id: bookingId, 'services.service': serviceId },
      { $pull: { services: { service: serviceId } } }
    ),

  clearServices: (bookingId) =>
    bookingsDao.updateOne({ _id: bookingId }, { $set: { services: [] } })
};
