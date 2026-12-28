// Prueba de punta a punta: levanta un MongoDB en memoria, corre el seed y el servidor
// reales como procesos aparte, y los prueba por HTTP y con un cliente de Socket.io.
// No usa el .env ni toca la base de Atlas. Se ejecuta con: node --test
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { io } from 'socket.io-client';

const PORT = 8099;
const BASE_URL = `http://localhost:${PORT}`;
const MISSING_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';

let mongo;
let server;
let env;

const newService = {
  name: 'Servicio de prueba',
  description: 'Creado por el test',
  duration: 30,
  price: 1000,
  category: 'Test'
};
const newBooking = {
  clientName: 'Cliente Test',
  clientEmail: 'test@example.com',
  date: '2027-05-20',
  time: '15:00'
};

const api = async (method, path, body) => {
  const res = await fetch(`${BASE_URL}/api${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
  return { status: res.status, body: await res.json() };
};

const page = async (path) => {
  const res = await fetch(`${BASE_URL}${path}`);
  return { status: res.status, html: await res.text() };
};

const createService = async (data = {}) =>
  (await api('POST', '/services', { ...newService, ...data })).body.payload;
const createBooking = async (data = {}) =>
  (await api('POST', '/bookings', { ...newBooking, ...data })).body.payload;

const assertError = ({ status, body }, expectedStatus) => {
  assert.equal(status, expectedStatus);
  assert.equal(body.status, 'error');
  assert.equal(typeof body.message, 'string');
  if (expectedStatus === 400 && body.errors) {
    for (const error of body.errors) assert.deepEqual(Object.keys(error), ['field', 'message']);
  }
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  env = {
    ...process.env,
    PORT: String(PORT),
    MONGO_URI: mongo.getUri('turnos'),
    NODE_ENV: 'test',
    APP_NAME: 'Turnos Test'
  };

  const seed = spawn(process.execPath, ['src/scripts/seed.js'], { env, stdio: 'inherit' });
  const [seedCode] = await once(seed, 'exit');
  assert.equal(seedCode, 0);

  server = spawn(process.execPath, ['src/server.js'], { env, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    server.stdout.on('data', (data) => data.toString().includes('escuchando') && resolve());
    server.on('exit', (code) => reject(new Error(`El servidor terminó con código ${code}`)));
  });
}, { timeout: 60000 });

after(async () => {
  server?.kill();
  await mongo?.stop();
});

test('servicios: listado con paginación por defecto', async () => {
  const { status, body } = await api('GET', '/services');
  assert.equal(status, 200);
  assert.equal(body.payload.length, 10);
  const { total, page, limit, totalPages, hasPrevPage, hasNextPage } = body;
  assert.deepEqual(
    { total, page, limit, totalPages, hasPrevPage, hasNextPage },
    { total: 12, page: 1, limit: 10, totalPages: 2, hasPrevPage: false, hasNextPage: true }
  );
});

test('servicios: filtros, orden y páginas', async () => {
  const unavailable = await api('GET', '/services?available=false');
  assert.equal(unavailable.body.total, 3);
  assert.ok(unavailable.body.payload.every((s) => s.available === false));

  const available = await api('GET', '/services?available=true');
  assert.equal(available.body.total, 9);
  assert.ok(available.body.payload.every((s) => s.available === true));

  const combined = await api('GET', `/services?category=${encodeURIComponent('Uñas')}&available=true&sortBy=price&order=desc`);
  assert.deepEqual(combined.body.payload.map((s) => s.price), [12000, 11000, 9000]);

  const first = await api('GET', '/services?limit=5&page=1');
  const last = await api('GET', '/services?limit=5&page=3');
  assert.equal(last.body.payload.length, 2);
  assert.equal(last.body.hasNextPage, false);
  assert.equal(last.body.hasPrevPage, true);
  assert.ok(!first.body.payload.some((s) => last.body.payload.some((l) => l._id === s._id)));

  assert.deepEqual((await api('GET', '/services?category=nada')).body.payload, []);
  assert.equal((await api('GET', '/services?page=1000000&limit=100')).status, 200);
});

test('servicios: query params inválidos → 400', async () => {
  const queries = [
    'page=0', 'page=abc', 'page=1.5', 'limit=0', 'limit=101', 'available=si', 'available=',
    'sortBy=password', 'order=arriba', 'category=a&category=b', 'page=99999999999999999999'
  ];
  for (const query of queries) assertError(await api('GET', `/services?${query}`), 400);
});

test('servicios: crear, obtener, actualizar parcialmente y eliminar', async () => {
  const created = await api('POST', '/services', { ...newService, _id: MISSING_ID, id: MISSING_ID });
  assert.equal(created.status, 201);
  assert.notEqual(created.body.payload._id, MISSING_ID);
  assert.equal(created.body.payload.id, undefined);
  assert.equal(created.body.payload.available, true);
  const id = created.body.payload._id;

  assert.equal((await api('GET', `/services/${id}`)).body.payload.name, newService.name);
  assert.equal((await api('GET', `/services/${id.toUpperCase()}`)).status, 200);

  await api('PUT', `/services/${id}`, { available: false });
  const updated = await api('PUT', `/services/${id}`, { price: 2500, _id: MISSING_ID });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.payload._id, id);
  assert.equal(updated.body.payload.price, 2500);
  assert.equal(updated.body.payload.name, newService.name);
  assert.equal(updated.body.payload.available, false, 'actualizar otro campo no debe cambiar available');

  assert.equal((await api('DELETE', `/services/${id}`)).status, 200);
  assertError(await api('GET', `/services/${id}`), 404);
});

test('servicios: datos incompletos o inválidos → 400', async () => {
  const incomplete = await api('POST', '/services', { name: 'Solo nombre' });
  assertError(incomplete, 400);
  assert.deepEqual(incomplete.body.errors.map((e) => e.field).sort(), ['category', 'description', 'duration', 'price']);

  assertError(await api('POST', '/services'), 400);
  assertError(await api('POST', '/services', '{mal json'), 400);
  assertError(await api('POST', '/services', []), 400);
  assertError(await api('POST', '/services', { ...newService, price: -1 }), 400);
  assertError(await api('POST', '/services', { ...newService, duration: 1.5 }), 400);
  assertError(await api('POST', '/services', { ...newService, name: '   ' }), 400);

  const { _id } = await createService();
  assertError(await api('PUT', `/services/${_id}`, {}), 400);
  assertError(await api('PUT', `/services/${_id}`, { _id: MISSING_ID }), 400);
  assertError(await api('PUT', `/services/${_id}`, { price: '100' }), 400);
  await api('DELETE', `/services/${_id}`);
});

test('servicios: id inválido → 400 e inexistente → 404', async () => {
  for (const [method, body] of [['GET'], ['PUT', { price: 1 }], ['DELETE']]) {
    assertError(await api(method, '/services/123', body), 400);
    assertError(await api(method, `/services/${MISSING_ID}`, body), 404);
  }
});

test('reservas: crear vacía, crear con servicios y validar', async () => {
  const empty = await api('POST', '/bookings', newBooking);
  assert.equal(empty.status, 201);
  assert.equal(empty.body.payload.status, 'pending');
  assert.deepEqual(empty.body.payload.services, []);

  const service = await createService();
  const withServices = await api('POST', '/bookings', {
    ...newBooking,
    services: [{ service: service._id }, { service: service._id.toUpperCase(), quantity: 2 }]
  });
  assert.equal(withServices.status, 201);
  assert.deepEqual(withServices.body.payload.services, [{ service: service._id, quantity: 3 }]);

  assertError(await api('POST', '/bookings', { ...newBooking, services: [{ service: MISSING_ID }] }), 404);
  assertError(await api('POST', '/bookings', { ...newBooking, services: [{ service: '123' }] }), 400);
  assertError(await api('POST', '/bookings', { ...newBooking, services: [service._id] }), 400);
  assertError(await api('POST', '/bookings', { clientName: 'Ana' }), 400);
  assertError(await api('POST', '/bookings', { ...newBooking, clientEmail: 'no-es-email' }), 400);
  assertError(await api('POST', '/bookings', { ...newBooking, date: '2027-02-30' }), 400);
  assertError(await api('POST', '/bookings', { ...newBooking, time: '25:00' }), 400);
  assertError(await api('POST', '/bookings', { ...newBooking, status: 'otro' }), 400);
});

test('reservas: el listado guarda referencias y el detalle trae populate', async () => {
  const service = await createService();
  const booking = await createBooking({ services: [{ service: service._id, quantity: 2 }] });

  const list = await api('GET', '/bookings');
  assert.equal(list.status, 200);
  assert.equal(list.body.payload.find((b) => b._id === booking._id).services[0].service, service._id);

  const detail = await api('GET', `/bookings/${booking._id}`);
  assert.deepEqual(detail.body.payload.services, [{ service, quantity: 2 }]);
});

test('reservas: el mismo servicio agregado dos veces incrementa quantity', async () => {
  const { _id: sid } = await createService();
  const { _id: bid } = await createBooking();
  const path = `/bookings/${bid}/services/${sid}`;

  assert.deepEqual((await api('POST', path)).body.payload.services, [{ service: sid, quantity: 1 }]);
  assert.deepEqual((await api('POST', path)).body.payload.services, [{ service: sid, quantity: 2 }]);
  assert.deepEqual((await api('POST', path, { quantity: 3 })).body.payload.services, [{ service: sid, quantity: 5 }]);
  assertError(await api('POST', path, { quantity: 0 }), 400);
});

test('reservas: agregados simultáneos no duplican el servicio', async () => {
  const { _id: sid } = await createService();
  const { _id: bid } = await createBooking();
  await Promise.all(Array.from({ length: 10 }, () => api('POST', `/bookings/${bid}/services/${sid}`)));
  const list = await api('GET', '/bookings');
  assert.deepEqual(list.body.payload.find((b) => b._id === bid).services, [{ service: sid, quantity: 10 }]);
});

test('reservas: modificar cantidad, quitar, vaciar y eliminar', async () => {
  const { _id: s1 } = await createService();
  const { _id: s2 } = await createService();
  const { _id: bid } = await createBooking({ services: [{ service: s1 }, { service: s2 }] });

  const updated = await api('PUT', `/bookings/${bid}/services/${s2}`, { quantity: 7 });
  assert.deepEqual(updated.body.payload.services, [{ service: s1, quantity: 1 }, { service: s2, quantity: 7 }]);
  for (const body of [{ quantity: 0 }, { quantity: 1.5 }, { quantity: '2' }, {}, undefined]) {
    assertError(await api('PUT', `/bookings/${bid}/services/${s2}`, body), 400);
  }

  const removed = await api('DELETE', `/bookings/${bid}/services/${s1}`);
  assert.deepEqual(removed.body.payload.services, [{ service: s2, quantity: 7 }]);
  assertError(await api('DELETE', `/bookings/${bid}/services/${s1}`), 404);
  assertError(await api('PUT', `/bookings/${bid}/services/${s1}`, { quantity: 2 }), 404);

  assert.deepEqual((await api('DELETE', `/bookings/${bid}/services`)).body.payload.services, []);
  assert.equal((await api('DELETE', `/bookings/${bid}`)).status, 200);
  assertError(await api('GET', `/bookings/${bid}`), 404);
});

test('reservas: ids inválidos → 400 e inexistentes → 404', async () => {
  const { _id: sid } = await createService();
  const { _id: bid } = await createBooking();

  assertError(await api('POST', `/bookings/${bid}/services/${MISSING_ID}`), 404);
  assertError(await api('POST', `/bookings/${bid}/services/123`), 400);

  const requests = [
    ['GET', ''], ['DELETE', ''], ['DELETE', '/services'], ['POST', `/services/${sid}`],
    ['PUT', `/services/${sid}`, { quantity: 1 }], ['DELETE', `/services/${sid}`]
  ];
  for (const [method, suffix, body] of requests) {
    assertError(await api(method, `/bookings/${MISSING_ID}${suffix}`, body), 404);
    assertError(await api(method, `/bookings/123${suffix}`, body), 400);
  }
});

test('una reserva con un servicio eliminado no rompe la API ni las vistas', async () => {
  const { _id: sid } = await createService();
  const { _id: bid } = await createBooking({ services: [{ service: sid, quantity: 2 }] });
  await api('DELETE', `/services/${sid}`);

  const detail = await api('GET', `/bookings/${bid}`);
  assert.equal(detail.status, 200);
  assert.deepEqual(detail.body.payload.services, [{ service: null, quantity: 2 }]);
  assert.equal((await api('GET', '/bookings')).status, 200);

  const list = await page('/bookings');
  assert.equal(list.status, 200);
  assert.match(list.html, /Servicio eliminado/);
  const detailPage = await page(`/bookings/${bid}`);
  assert.equal(detailPage.status, 200);
  assert.match(detailPage.html, /Este servicio fue eliminado/);

  assert.deepEqual((await api('DELETE', `/bookings/${bid}/services/${sid}`)).body.payload.services, []);
});

test('vistas: muestran los datos, tienen alias en /views y escapan HTML', async () => {
  const service = await createService({ name: '<img src=x>' });
  const booking = await createBooking({ services: [{ service: service._id }] });

  for (const path of ['/services', '/realtime-services']) {
    const { status, html } = await page(path);
    assert.equal(status, 200);
    for (const text of ['Corte de pelo', 'Corte clásico con lavado incluido', '30 min', '$ 8000', 'Peluquería', 'Disponible', 'No disponible']) {
      assert.ok(html.includes(text), `${path} debe mostrar ${text}`);
    }
    assert.ok(!html.includes('<img src=x>'));
  }
  for (const path of ['/services', '/bookings']) {
    assert.equal((await page(`/views${path}`)).html, (await page(path)).html);
  }
  assert.match((await page('/bookings')).html, /Ana Gómez/);
  assert.match((await page(`/bookings/${booking._id}`)).html, /&lt;img src&#x3D;x&gt;/);

  const missing = await page(`/bookings/${MISSING_ID}`);
  assert.equal(missing.status, 404);
  assert.match(missing.html, /Error 404/);
  assert.equal((await page('/bookings/123')).status, 400);
  assert.equal((await page('/no-existe')).status, 404);
  assert.equal((await page('/css/styles.css')).status, 200);
  assertError(await api('GET', '/no-existe'), 404);
});

test('Socket.io: crear, actualizar y eliminar emiten un evento', async () => {
  const socket = io(BASE_URL, { forceNew: true });
  try {
    await once(socket, 'connect');
    const signal = AbortSignal.timeout(5000);

    const created = once(socket, 'service:created', { signal });
    const service = await createService();
    assert.deepEqual((await created)[0], service);

    const updated = once(socket, 'service:updated', { signal });
    await api('PUT', `/services/${service._id}`, { price: 9999 });
    assert.equal((await updated)[0].price, 9999);

    const deleted = once(socket, 'service:deleted', { signal });
    await api('DELETE', `/services/${service._id}`);
    assert.equal((await deleted)[0]._id, service._id);
  } finally {
    socket.close();
  }
});

// Va último porque apaga la base de datos
test('error inesperado → 500 sin exponer detalles', { timeout: 45000 }, async () => {
  await mongo.stop();
  const response = await api('GET', '/services');
  assertError(response, 500);
  assert.equal(response.body.message, 'Ocurrió un error inesperado en el servidor');
});
