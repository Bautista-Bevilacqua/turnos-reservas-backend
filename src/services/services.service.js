import { servicesRepository } from '../repositories/services.repository.js';
import { notFoundError } from '../utils/app-error.js';

const ensureFound = (service, id) => {
  if (!service) throw notFoundError(`No existe un servicio con el id ${id}`);
  return service;
};

export const servicesService = {
  getAllServices: () => servicesRepository.getAll(),

  getServiceById: async (id) => ensureFound(await servicesRepository.getById(id), id),

  createService: (data) => servicesRepository.create(data),

  updateService: async (id, data) => ensureFound(await servicesRepository.update(id, data), id),

  deleteService: async (id) => ensureFound(await servicesRepository.delete(id), id)
};
