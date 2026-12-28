import { BookingModel } from '../models/booking.model.js';

const POPULATE_SERVICES = 'services.service';

export const bookingsDao = {
  find: () => BookingModel.find().sort({ createdAt: 1, _id: 1 }).lean(),

  findPopulated: () =>
    BookingModel.find().sort({ createdAt: 1, _id: 1 }).populate(POPULATE_SERVICES).lean(),

  findById: (id) => BookingModel.findById(id).lean(),

  findByIdPopulated: (id) => BookingModel.findById(id).populate(POPULATE_SERVICES).lean(),

  create: async (data) => (await BookingModel.create(data)).toObject(),

  insertMany: (data) => BookingModel.insertMany(data),

  // Actualiza la primera reserva que cumpla el filtro. Devuelve null si no hay ninguna.
  updateOne: (filter, update) =>
    BookingModel.findOneAndUpdate(filter, update, {
      returnDocument: 'after',
      runValidators: true
    }).lean(),

  deleteById: (id) => BookingModel.findByIdAndDelete(id).lean(),

  deleteAll: () => BookingModel.deleteMany({})
};
