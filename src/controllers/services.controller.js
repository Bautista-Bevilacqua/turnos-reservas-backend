import { servicesService } from '../services/services.service.js';

// En Express 5, si una función async falla, el error llega solo al middleware de errores
export const getServices = async (req, res) => {
  const services = await servicesService.getAllServices();
  res.json({ status: 'success', payload: services });
};

export const getServiceById = async (req, res) => {
  const service = await servicesService.getServiceById(req.params.sid);
  res.json({ status: 'success', payload: service });
};

export const createService = async (req, res) => {
  const service = await servicesService.createService(req.body);
  res.status(201).json({ status: 'success', payload: service });
};

export const updateService = async (req, res) => {
  const service = await servicesService.updateService(req.params.sid, req.body);
  res.json({ status: 'success', payload: service });
};

export const deleteService = async (req, res) => {
  const service = await servicesService.deleteService(req.params.sid);
  res.json({ status: 'success', payload: service });
};
