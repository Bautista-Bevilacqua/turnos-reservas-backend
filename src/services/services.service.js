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

  createService: (data) => servicesRepository.create(data),

  updateService: async (id, data) => ensureFound(await servicesRepository.update(id, data), id),

  deleteService: async (id) => ensureFound(await servicesRepository.delete(id), id)
};
