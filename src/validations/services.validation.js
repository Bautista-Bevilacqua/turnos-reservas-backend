import { z } from 'zod';

export const SORT_FIELDS = ['name', 'price', 'duration', 'category', 'createdAt'];

export const objectIdSchema = z
  .string('Debe ser un id de MongoDB')
  .regex(/^[0-9a-f]{24}$/i, 'Debe ser un id de MongoDB válido (24 caracteres hexadecimales)')
  .toLowerCase();

const requiredText = (max) =>
  z
    .string('Es obligatorio y debe ser un texto')
    .trim()
    .min(1, 'No puede estar vacío')
    .max(max, `Puede tener hasta ${max} caracteres`);

const serviceFields = z.object({
  name: requiredText(100),
  description: requiredText(500),
  duration: z
    .number('Es obligatoria y debe ser un número')
    .int('Debe ser un número entero de minutos')
    .min(1, 'Debe ser mayor a 0'),
  price: z.number('Es obligatorio y debe ser un número').min(0, 'No puede ser negativo'),
  category: requiredText(50),
  available: z.boolean('Debe ser true o false')
});

// Zod descarta los campos que no están en el esquema, por eso id y _id se ignoran
export const createServiceSchema = serviceFields.extend({
  available: serviceFields.shape.available.default(true)
});

// Parte de serviceFields y no de createServiceSchema: con el default,
// una actualización parcial volvería a poner available en true
export const updateServiceSchema = serviceFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Enviá al menos un campo válido para actualizar');

export const serviceParamsSchema = z.object({ sid: objectIdSchema });

export const listServicesQuerySchema = z.object({
  category: z.string('Debe ser un único texto').trim().min(1, 'No puede estar vacía').optional(),
  // z.coerce.boolean() convertiría "false" en true, por eso se traduce a mano
  available: z
    .enum(['true', 'false'], 'Debe ser true o false')
    .transform((value) => value === 'true')
    .optional(),
  page: z.coerce
    .number('Debe ser un número')
    .int('Debe ser un número entero')
    .min(1, 'Debe ser mayor o igual a 1')
    .max(1000000, 'Debe ser menor o igual a 1000000')
    .default(1),
  limit: z.coerce
    .number('Debe ser un número')
    .int('Debe ser un número entero')
    .min(1, 'Debe ser mayor o igual a 1')
    .max(100, 'Debe ser menor o igual a 100')
    .default(10),
  sortBy: z.enum(SORT_FIELDS, `Debe ser uno de: ${SORT_FIELDS.join(', ')}`).default('createdAt'),
  order: z.enum(['asc', 'desc'], 'Debe ser asc o desc').default('asc')
});
