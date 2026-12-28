import { servicesService } from '../services/services.service.js';

// En Express 5, si una función async falla, el error llega solo al middleware de errores
export const getServices = async (req, res) => {
  const { services, ...pagination } = await servicesService.getServices(res.locals.validated.query);
  res.json({ status: 'success', payload: services, ...pagination });
};

export const getServiceById = async (req, res) => {
  const service = await servicesService.getServiceById(res.locals.validated.params.sid);
  res.json({ status: 'success', payload: service });
};

export const createService = async (req, res) => {
  const service = await servicesService.createService(res.locals.validated.body);
  res.status(201).json({ status: 'success', payload: service });
};

export const updateService = async (req, res) => {
  const { params, body } = res.locals.validated;
  const service = await servicesService.updateService(params.sid, body);
  res.json({ status: 'success', payload: service });
};

export const deleteService = async (req, res) => {
  const service = await servicesService.deleteService(res.locals.validated.params.sid);
  res.json({ status: 'success', payload: service });
};
