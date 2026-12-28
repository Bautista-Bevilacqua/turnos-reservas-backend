import { ServiceModel } from '../models/service.model.js';

// Se usa lean() para devolver objetos planos en lugar de documentos de Mongoose
export const servicesDao = {
  find: ({ filter = {}, sort = {}, skip = 0, limit = 0 } = {}) =>
    ServiceModel.find(filter).sort(sort).skip(skip).limit(limit).lean(),

  count: (filter = {}) => ServiceModel.countDocuments(filter),

  findById: (id) => ServiceModel.findById(id).lean(),

  create: async (data) => (await ServiceModel.create(data)).toObject(),

  insertMany: (data) => ServiceModel.insertMany(data),

  updateById: (id, data) =>
    ServiceModel.findByIdAndUpdate(
      id,
      { $set: data },
      { returnDocument: 'after', runValidators: true }
    ).lean(),

  deleteById: (id) => ServiceModel.findByIdAndDelete(id).lean(),

  deleteAll: () => ServiceModel.deleteMany({})
};
