// Carga datos de ejemplo. Atención: borra los servicios y reservas existentes.
import { connectDB, disconnectDB } from '../config/db.config.js';
import { bookingsDao } from '../dao/bookings.dao.js';
import { servicesDao } from '../dao/services.dao.js';

const services = [
  { name: 'Corte de pelo', description: 'Corte clásico con lavado incluido', duration: 30, price: 8000, category: 'Peluquería', available: true },
  { name: 'Coloración', description: 'Color completo con productos sin amoníaco', duration: 90, price: 25000, category: 'Peluquería', available: true },
  { name: 'Peinado para eventos', description: 'Peinado recogido o semirrecogido', duration: 60, price: 18000, category: 'Peluquería', available: false },
  { name: 'Masaje descontracturante', description: 'Masaje de espalda y cuello', duration: 50, price: 15000, category: 'Masajes', available: true },
  { name: 'Masaje relajante', description: 'Masaje de cuerpo completo con aceites', duration: 60, price: 17000, category: 'Masajes', available: true },
  { name: 'Drenaje linfático', description: 'Técnica manual suave', duration: 45, price: 16000, category: 'Masajes', available: false },
  { name: 'Limpieza facial', description: 'Limpieza profunda e hidratación', duration: 60, price: 14000, category: 'Estética', available: true },
  { name: 'Perfilado de cejas', description: 'Diseño y perfilado con pinza', duration: 20, price: 5000, category: 'Estética', available: true },
  { name: 'Manicura', description: 'Limado, cutículas y esmaltado', duration: 40, price: 9000, category: 'Uñas', available: true },
  { name: 'Pedicura', description: 'Tratamiento completo de pies', duration: 50, price: 11000, category: 'Uñas', available: true },
  { name: 'Esmaltado semipermanente', description: 'Duración aproximada de tres semanas', duration: 45, price: 12000, category: 'Uñas', available: true },
  { name: 'Uñas esculpidas', description: 'Esculpidas en gel', duration: 120, price: 22000, category: 'Uñas', available: false }
];

const buildBookings = ([corte, color, , masaje, , , facial]) => [
  {
    clientName: 'Ana Gómez',
    clientEmail: 'ana@example.com',
    date: '2027-03-10',
    time: '10:00',
    status: 'confirmed',
    services: [
      { service: corte._id, quantity: 1 },
      { service: color._id, quantity: 1 }
    ]
  },
  {
    clientName: 'Luis Pérez',
    clientEmail: 'luis@example.com',
    date: '2027-03-11',
    time: '16:30',
    services: [
      { service: masaje._id, quantity: 2 },
      { service: facial._id, quantity: 1 }
    ]
  },
  {
    clientName: 'Carla Díaz',
    clientEmail: 'carla@example.com',
    date: '2027-03-12',
    time: '09:15',
    status: 'cancelled',
    services: []
  }
];

try {
  await connectDB();
  await bookingsDao.deleteAll();
  await servicesDao.deleteAll();

  const createdServices = await servicesDao.insertMany(services);
  const createdBookings = await bookingsDao.insertMany(buildBookings(createdServices));

  console.log(`Seed completo: ${createdServices.length} servicios y ${createdBookings.length} reservas`);
} catch (error) {
  console.error('No se pudo ejecutar el seed:', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
