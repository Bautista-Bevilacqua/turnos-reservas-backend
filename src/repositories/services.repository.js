import { servicesDao } from '../dao/services.dao.js';

// createdAt define el orden por defecto y _id desempata para que siempre sea estable
const DEFAULT_SORT = { createdAt: 1, _id: 1 };

export const servicesRepository = {
  getAll: () => servicesDao.find({ sort: DEFAULT_SORT }),
  getPage: ({ filter, sortBy, order, skip, limit }) =>
    servicesDao.find({ filter, sort: { [sortBy]: order === 'desc' ? -1 : 1, _id: 1 }, skip, limit }),
  count: (filter) => servicesDao.count(filter),
  getById: (id) => servicesDao.findById(id),
  getByIds: (ids) => servicesDao.find({ filter: { _id: { $in: ids } } }),
  create: (data) => servicesDao.create(data),
  update: (id, data) => servicesDao.updateById(id, data),
  delete: (id) => servicesDao.deleteById(id)
};
