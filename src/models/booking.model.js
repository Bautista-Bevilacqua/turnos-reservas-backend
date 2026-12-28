import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, required: true, trim: true, lowercase: true },
    date: { type: String, required: true }, // AAAA-MM-DD
    time: { type: String, required: true }, // HH:MM
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending'
    },
    // Solo se guarda la referencia al servicio y la cantidad, nunca el servicio completo
    services: [
      {
        _id: false,
        service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
        quantity: { type: Number, required: true, min: 1, default: 1 }
      }
    ]
  },
  { timestamps: true, versionKey: false }
);

export const BookingModel = mongoose.model('Booking', bookingSchema);
