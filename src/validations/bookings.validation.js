import { z } from 'zod';
import { objectIdSchema } from './services.validation.js';

const quantitySchema = z
  .number('Es obligatoria y debe ser un número')
  .int('Debe ser un número entero')
  .min(1, 'Debe ser mayor o igual a 1');

export const createBookingSchema = z.object({
  clientName: z
    .string('Es obligatorio y debe ser un texto')
    .trim()
    .min(1, 'No puede estar vacío')
    .max(100, 'Puede tener hasta 100 caracteres'),
  clientEmail: z.email('Es obligatorio y debe ser un email válido'),
  date: z.iso.date('Es obligatoria y debe ser una fecha real con formato AAAA-MM-DD'),
  time: z
    .string('Es obligatoria y debe tener formato HH:MM')
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Debe tener formato HH:MM (de 00:00 a 23:59)'),
  status: z
    .enum(['pending', 'confirmed', 'cancelled'], 'Debe ser pending, confirmed o cancelled')
    .default('pending'),
  services: z
    .array(
      z.object(
        { service: objectIdSchema, quantity: quantitySchema.default(1) },
        'Cada elemento debe tener la forma { service, quantity }'
      ),
      'Debe ser una lista de servicios'
    )
    .max(50, 'Puede tener hasta 50 servicios')
    .default([])
});

export const bookingParamsSchema = z.object({ bid: objectIdSchema });

export const bookingServiceParamsSchema = z.object({ bid: objectIdSchema, sid: objectIdSchema });

// El body es opcional: si no se envía quantity, se agrega una unidad
export const addServiceSchema = z.object({ quantity: quantitySchema.default(1) });

export const updateQuantitySchema = z.object({ quantity: quantitySchema });
