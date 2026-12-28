import { bookingsRepository } from '../repositories/bookings.repository.js';
import { servicesRepository } from '../repositories/services.repository.js';
import { notFoundError } from '../utils/app-error.js';

const ensureBooking = (booking, id) => {
  if (!booking) throw notFoundError(`No existe una reserva con el id ${id}`);
  return booking;
};

const ensureServiceInBooking = (booking, serviceId) => {
  if (!booking) throw notFoundError(`La reserva no tiene el servicio con id ${serviceId}`);
  return booking;
};

// Si el mismo servicio viene repetido, lo deja una sola vez y suma las cantidades
const mergeRepeatedServices = (items) => {
  const quantities = new Map();
  for (const { service, quantity } of items) {
    quantities.set(service, (quantities.get(service) ?? 0) + quantity);
  }
  return [...quantities].map(([service, quantity]) => ({ service, quantity }));
};

const ensureServicesExist = async (ids) => {
  const found = await servicesRepository.getByIds(ids);
  const foundIds = new Set(found.map((service) => service._id.toString()));
  const missing = ids.filter((id) => !foundIds.has(id));
  if (missing.length > 0) {
    throw notFoundError(`No existen los servicios con id: ${missing.join(', ')}`);
  }
};

export const bookingsService = {
  getBookings: () => bookingsRepository.getAll(),

  getBookingsWithServices: () => bookingsRepository.getAllWithServices(),

  getBookingById: async (bookingId) =>
    ensureBooking(await bookingsRepository.getByIdWithServices(bookingId), bookingId),

  createBooking: async (data) => {
    const services = mergeRepeatedServices(data.services ?? []);
    if (services.length > 0) {
      await ensureServicesExist(services.map(({ service }) => service));
    }
    return bookingsRepository.create({ ...data, services });
  },

  // Regla de negocio: si el servicio ya está en la reserva se incrementa quantity,
  // y si no está se agrega.
  addServiceToBooking: async (bookingId, serviceId, quantity) => {
    ensureBooking(await bookingsRepository.getById(bookingId), bookingId);
    await ensureServicesExist([serviceId]);

    const incremented = await bookingsRepository.incrementServiceQuantity(bookingId, serviceId, quantity);
    if (incremented) return incremented;

    const added = await bookingsRepository.addService(bookingId, serviceId, quantity);
    if (added) return added;

    // Otro request agregó el mismo servicio justo entre los dos pasos anteriores
    return ensureBooking(
      await bookingsRepository.incrementServiceQuantity(bookingId, serviceId, quantity),
      bookingId
    );
  },

  updateServiceQuantity: async (bookingId, serviceId, quantity) => {
    ensureBooking(await bookingsRepository.getById(bookingId), bookingId);
    return ensureServiceInBooking(
      await bookingsRepository.setServiceQuantity(bookingId, serviceId, quantity),
      serviceId
    );
  },

  // No exige que el servicio siga existiendo: así se pueden quitar los que ya fueron eliminados
  removeServiceFromBooking: async (bookingId, serviceId) => {
    ensureBooking(await bookingsRepository.getById(bookingId), bookingId);
    return ensureServiceInBooking(
      await bookingsRepository.removeService(bookingId, serviceId),
      serviceId
    );
  },

  clearBooking: async (bookingId) =>
    ensureBooking(await bookingsRepository.clearServices(bookingId), bookingId),

  deleteBooking: async (bookingId) =>
    ensureBooking(await bookingsRepository.delete(bookingId), bookingId)
};
