import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  PORT: z.coerce
    .number('debe ser un número')
    .int('debe ser un número entero')
    .min(1, 'debe ser mayor a 0')
    .max(65535, 'debe ser menor a 65536'),
  MONGO_URI: z
    .string('es obligatoria')
    .regex(/^mongodb(\+srv)?:\/\//, 'debe empezar con mongodb:// o mongodb+srv://')
    .refine((uri) => !uri.includes('<'), 'todavía tiene los valores de ejemplo: reemplazalos por los tuyos'),
  NODE_ENV: z.enum(['development', 'production', 'test'], 'debe ser development, production o test'),
  APP_NAME: z.string('es obligatoria').trim().min(1, 'es obligatoria')
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('No se pudo iniciar: hay variables de entorno faltantes o inválidas.');
  for (const issue of result.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  console.error('Revisá tu archivo .env (podés usar .env.example como guía).');
  process.exit(1);
}

export const env = result.data;
