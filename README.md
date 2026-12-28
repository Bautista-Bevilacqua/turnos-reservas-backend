# Sistema Backend de Turnos y Reservas

Entrega final de Backend I (Coderhouse). Es una API REST para administrar los servicios de un negocio y las reservas de sus clientes, con persistencia en MongoDB, vistas con Handlebars y actualización en tiempo real con Socket.io.

## Tecnologías

- Node.js con ES Modules
- Express 5
- MongoDB Atlas y Mongoose
- Zod (validaciones)
- express-handlebars (vistas)
- Socket.io (tiempo real)
- dotenv (variables de entorno)
- mongodb-memory-server y socket.io-client (solo para las pruebas)

## Instalación

Requiere Node.js 20.19 o superior.

```bash
git clone <url-del-repositorio>
cd <carpeta-del-repositorio>
npm install
```

## Configuración

### 1. MongoDB Atlas

1. Crear una cuenta en [MongoDB Atlas](https://www.mongodb.com/atlas) y un cluster gratuito.
2. En **Database Access**, crear un usuario con contraseña y permisos de lectura y escritura.
3. En **Network Access**, agregar la IP desde la que se va a conectar.
4. En el cluster, elegir **Connect → Drivers** y copiar la cadena de conexión.
5. Agregarle el nombre de la base antes del `?`, por ejemplo `/turnos`.

Si la contraseña tiene caracteres especiales (`@`, `:`, `/`, `#`), hay que escribirlos codificados. Por ejemplo, `@` es `%40`.

### 2. Variables de entorno

Copiar `.env.example` como `.env` y completar los valores:

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `8080` |
| `MONGO_URI` | Cadena de conexión de MongoDB | `mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/turnos` |
| `NODE_ENV` | `development`, `production` o `test` | `development` |
| `APP_NAME` | Nombre que se muestra en las vistas | `Sistema de Turnos y Reservas` |

Todas son obligatorias. Si falta alguna o es inválida, la aplicación no inicia e indica cuál es.

## Ejecución

```bash
npm run seed   # carga datos de ejemplo
npm run dev    # desarrollo, se reinicia con cada cambio
npm start      # ejecución normal
```

> **Atención:** el seed borra todos los servicios y reservas de la base antes de cargar 12 servicios y 3 reservas de ejemplo.

Con el puerto del ejemplo, la aplicación queda en `http://localhost:8080`.

## Arquitectura en capas

```
routes → controllers → services → repositories → DAO → models
```

| Capa | Responsabilidad |
|---|---|
| `routes/` | Define los endpoints y conecta middlewares con controllers |
| `controllers/` | Lee el request, llama al service y responde |
| `services/` | Reglas de negocio. No conoce `req`/`res` ni los modelos |
| `repositories/` | Métodos de acceso a datos, sin reglas de negocio |
| `dao/` | Único lugar que consulta los modelos de Mongoose |
| `models/` | Esquemas de MongoDB |

Otras carpetas: `config/` (entorno, base de datos y Socket.io), `validations/` (esquemas de Zod), `middlewares/` (validación y errores), `utils/` (clase de error con código HTTP), `views/` y `public/` (vistas y archivos estáticos), `scripts/` (seed).

Las vistas usan los mismos services que la API.

## Endpoints

### Servicios

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/services` | Lista con filtros, orden y paginación |
| GET | `/api/services/:sid` | Obtiene un servicio |
| POST | `/api/services` | Crea un servicio (201) |
| PUT | `/api/services/:sid` | Actualiza los campos enviados |
| DELETE | `/api/services/:sid` | Elimina un servicio |

Body para crear un servicio (`available` es opcional, por defecto `true`):

```json
{
  "name": "Corte de pelo",
  "description": "Corte clásico con lavado incluido",
  "duration": 30,
  "price": 8000,
  "category": "Peluquería",
  "available": true
}
```

### Reservas

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/bookings` | Crea una reserva (201) |
| GET | `/api/bookings` | Lista las reservas, con los ids de sus servicios |
| GET | `/api/bookings/:bid` | Obtiene una reserva con los datos completos de cada servicio |
| DELETE | `/api/bookings/:bid` | Elimina la reserva |
| POST | `/api/bookings/:bid/services/:sid` | Agrega un servicio. Si ya estaba, incrementa `quantity` |
| PUT | `/api/bookings/:bid/services/:sid` | Modifica `quantity` |
| DELETE | `/api/bookings/:bid/services/:sid` | Quita ese servicio |
| DELETE | `/api/bookings/:bid/services` | Vacía la reserva |

Body para crear una reserva (`status` y `services` son opcionales):

```json
{
  "clientName": "Ana Gómez",
  "clientEmail": "ana@example.com",
  "date": "2027-03-10",
  "time": "10:00",
  "services": [{ "service": "<id-del-servicio>", "quantity": 1 }]
}
```

Al agregar un servicio, el body es opcional: `{ "quantity": 2 }` suma dos unidades y, sin body, suma una.

## Filtros, paginación y orden

| Parámetro | Valores | Por defecto |
|---|---|---|
| `category` | Texto exacto, distingue mayúsculas y tildes | sin filtro |
| `available` | `true` o `false` | sin filtro |
| `page` | Entero desde 1 | `1` |
| `limit` | Entero de 1 a 100 | `10` |
| `sortBy` | `name`, `price`, `duration`, `category`, `createdAt` | `createdAt` |
| `order` | `asc` o `desc` | `asc` |

```
GET /api/services?available=false
GET /api/services?category=Masajes&sortBy=price&order=desc
GET /api/services?page=2&limit=5
```

Respuesta:

```json
{
  "status": "success",
  "payload": [],
  "total": 12,
  "page": 2,
  "limit": 5,
  "totalPages": 3,
  "hasPrevPage": true,
  "hasNextPage": true
}
```

## Validaciones y errores

Zod valida params, query y body en un middleware, antes de llegar a la base de datos.

| Código | Cuándo |
|---|---|
| 400 | Datos, query params o ids con formato inválido |
| 404 | El servicio, la reserva o la ruta no existe |
| 500 | Error inesperado (el detalle solo queda en la consola) |

Todos los errores de la API tienen el mismo formato. `errors` aparece cuando hay campos inválidos:

```json
{
  "status": "error",
  "message": "Los datos enviados no son válidos",
  "errors": [{ "field": "price", "message": "No puede ser negativo" }]
}
```

El id siempre lo genera MongoDB: si el body trae `id` o `_id`, se ignora.

## Ejemplo de reserva con populate

En la base solo se guarda la referencia al servicio y la cantidad. `GET /api/bookings/:bid` completa los datos:

```json
{
  "status": "success",
  "payload": {
    "_id": "665f1c2ab7e4c81234567890",
    "clientName": "Luis Pérez",
    "clientEmail": "luis@example.com",
    "date": "2027-03-11",
    "time": "16:30",
    "status": "pending",
    "services": [
      {
        "service": {
          "_id": "665f1c2ab7e4c81234567801",
          "name": "Masaje descontracturante",
          "description": "Masaje de espalda y cuello",
          "duration": 50,
          "price": 15000,
          "category": "Masajes",
          "available": true,
          "createdAt": "2027-01-05T12:00:00.000Z",
          "updatedAt": "2027-01-05T12:00:00.000Z"
        },
        "quantity": 2
      }
    ],
    "createdAt": "2027-01-05T12:00:00.000Z",
    "updatedAt": "2027-01-05T12:00:00.000Z"
  }
}
```

## Vistas

| Ruta | Contenido |
|---|---|
| `/services` y `/views/services` | Listado de servicios |
| `/realtime-services` | El mismo listado, actualizado en vivo |
| `/bookings` y `/views/bookings` | Reservas con sus servicios |
| `/bookings/:bid` | Detalle de una reserva |

## Cómo probar el tiempo real

1. Abrir `http://localhost:8080/realtime-services` en el navegador.
2. Crear, actualizar o eliminar un servicio desde Postman, Thunder Client o la consola:

```bash
curl -X POST http://localhost:8080/api/services -H "Content-Type: application/json" -d '{"name":"Servicio nuevo","description":"Prueba en vivo","duration":30,"price":5000,"category":"Test"}'
```

3. La tabla cambia sin recargar la página.

Los eventos son `service:created`, `service:updated` y `service:deleted`, y llevan el servicio afectado.

## Pruebas

```bash
node --test
```

Levanta un MongoDB en memoria y el servidor real, y prueba los endpoints, las vistas y los eventos de Socket.io. No usa el `.env` ni toca la base de Atlas. La primera vez descarga el binario de MongoDB, por lo que puede demorar.

## Notas adicionales

- Si se elimina un servicio que está en una reserva, la reserva se conserva: el detalle devuelve `"service": null` y las vistas lo muestran como eliminado. Se puede quitar con `DELETE /api/bookings/:bid/services/:sid`, usando el id que aparece en `GET /api/bookings`.
- `available` es informativo: no impide agregar un servicio a una reserva.
- El modelo `Message` está definido, pero no tiene endpoints.
- El seed escribe directo en la base, así que no emite eventos de Socket.io.
