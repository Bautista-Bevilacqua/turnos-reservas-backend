const socket = io();

const tableBody = document.getElementById('services');
const emptyMessage = document.getElementById('empty');
const connection = document.getElementById('connection');

const findRow = (id) => tableBody.querySelector(`tr[data-id="${id}"]`);

const updateEmptyMessage = () => {
  emptyMessage.hidden = tableBody.children.length > 0;
};

// textContent muestra los datos como texto: si alguien carga HTML en un campo, no se ejecuta
const createCell = (label, text) => {
  const cell = document.createElement('td');
  cell.dataset.label = label;
  cell.textContent = text;
  return cell;
};

const createRow = (service) => {
  const row = document.createElement('tr');
  row.dataset.id = service._id;
  row.append(
    createCell('Nombre', service.name),
    createCell('Descripción', service.description),
    createCell('Duración', `${service.duration} min`),
    createCell('Precio', `$ ${service.price}`),
    createCell('Categoría', service.category),
    createCell('Disponibilidad', service.available ? 'Disponible' : 'No disponible')
  );
  return row;
};

const saveRow = (service) => {
  const currentRow = findRow(service._id);
  if (currentRow) {
    currentRow.replaceWith(createRow(service));
  } else {
    tableBody.append(createRow(service));
  }
  updateEmptyMessage();
};

socket.on('service:created', saveRow);
socket.on('service:updated', saveRow);
socket.on('service:deleted', ({ _id }) => {
  findRow(_id)?.remove();
  updateEmptyMessage();
});

socket.on('connect', () => {
  connection.textContent = 'conectado';
});
socket.on('disconnect', () => {
  connection.textContent = 'desconectado';
});
// Al reconectar se recarga la lista, por si hubo cambios durante el corte
socket.io.on('reconnect', () => window.location.reload());
