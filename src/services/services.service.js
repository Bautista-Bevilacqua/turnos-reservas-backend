import { emitEvent } from '../config/socket.config.js';
import { servicesRepository } from '../repositories/services.repository.js';
import { notFoundError } from '../utils/app-error.js';

const ensureFound = (service, id) => {
  if (!service) throw notFoundError(`No existe un servicio con el id ${id}`);
  return service;
};

export const servicesService = {
  // Listado completo, para las vistas
  getAllServices: () => servicesRepository.getAll(),

  // Listado con filtros, orden y paginación, para la API
  getServices: async ({ category, available, page, limit, sortBy, order }) => {
    const filter = {};
    if (category !== undefined) filter.category = category;
    if (available !== undefined) filter.available = available;

    const [services, total] = await Promise.all([
      servicesRepository.getPage({ filter, sortBy, order, skip: (page - 1) * limit, limit }),
      servicesRepository.count(filter)
    ]);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      services,
      total,
      page,
      limit,
      totalPages,
      hasPrevPage: page > 1,
      hasNextPage: page < totalPages
    };
  },

  getServiceById: async (id) => ensureFound(await servicesRepository.getById(id), id),

  createService: async (data) => {
    const service = await servicesRepository.create(data);
    emitEvent('service:created', service);
    return service;
  },

  updateService: async (id, data) => {
    const service = ensureFound(await servicesRepository.update(id, data), id);
    emitEvent('service:updated', service);
    return service;
  },

  deleteService: async (id) => {
    const service = ensureFound(await servicesRepository.delete(id), id);
    emitEvent('service:deleted', service);
    return service;
  }
};
