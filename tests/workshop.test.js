const assert = require('node:assert/strict');
const { once } = require('node:events');
const { appendFile, mkdir, mkdtemp, readFile, rename, rm, rmdir } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { createApp } = require('../server.js');

const registrationRoute = '/api/registrations';
const feedbackRoute = '/api/feedback';
const registrationHeader = 'name,email,role\r\n';
const feedbackHeader = 'rating,comment\r\n';

async function startWorkshop(context, dataDirectory) {
  if (!dataDirectory) {
    dataDirectory = await mkdtemp(join(tmpdir(), 'taller-test-'));
    context.after(() => rm(dataDirectory, { recursive: true, force: true }));
  }
  const app = await createApp({ dataDirectory });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const close = () => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
  context.after(async () => {
    if (server.listening) await close();
  });

  return {
    dataDirectory,
    close,
    request: (route, options) => fetch(origin + route, options),
    post: (route, body) => fetch(origin + route, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
    csv: (file) => readFile(join(dataDirectory, file), 'utf8'),
  };
}

test('guarda las cuatro variantes de un registro y agrega otra fila si el correo se repite', async context => {
  const workshop = await startWorkshop(context);
  const variants = [
    { name: '  Ana Pérez  ' },
    { name: 'Beto', email: ' beto+sesion@example.org ' },
    { name: 'Cris', role: 'Docente' },
    { name: 'Dani', email: 'dani@example.org', role: 'Estudiante' },
  ];
  for (const body of variants) {
    const response = await workshop.post(registrationRoute, body);
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { message: 'Registro guardado.' });
  }
  const before = await workshop.csv('registrations.csv');
  assert.equal(before, registrationHeader +
    'Ana Pérez,,\r\nBeto,beto+sesion@example.org,\r\nCris,,Docente\r\nDani,dani@example.org,Estudiante\r\n');

  const repeated = await workshop.post(registrationRoute, variants[3]);
  assert.equal(repeated.status, 201);
  assert.equal(await workshop.csv('registrations.csv'), before + 'Dani,dani@example.org,Estudiante\r\n');
  assert.equal(await workshop.csv('feedback.csv'), feedbackHeader);
});

test('rechaza registros inválidos e identifica el campo sin escribir en el CSV', async context => {
  const workshop = await startWorkshop(context);
  const cases = [
    [{}, 'name'],
    [{ name: ' \t ' }, 'name'],
    [{ name: 42 }, 'name'],
    [{ name: 'Ana', email: 'ana.example.org' }, 'email'],
    [{ name: 'Ana', email: 'ana@' }, 'email'],
    [{ name: 'Ana', role: null }, 'role'],
    [{ name: 'Ana', rating: 5 }, 'rating'],
  ];
  for (const [body, field] of cases) {
    const response = await workshop.post(registrationRoute, body);
    assert.equal(response.status, 400);
    assert.ok((await response.json()).fieldErrors[field]);
  }
  assert.equal(await workshop.csv('registrations.csv'), registrationHeader);
});

test('guarda las diez variantes de feedback con y sin registro previo', async context => {
  const workshop = await startWorkshop(context);
  const rows = [];

  for (const hasRegistration of [false, true]) {
    const registration = hasRegistration ? 'Ana,,\r\n' : '';
    if (hasRegistration) {
      assert.equal((await workshop.post(registrationRoute, { name: 'Ana' })).status, 201);
    }
    for (const rating of [1, 2, 3, 4, 5]) {
      const withoutComment = await workshop.post(feedbackRoute, { rating });
      assert.equal(withoutComment.status, 201);
      assert.deepEqual(await withoutComment.json(), { message: 'Feedback guardado.' });
      assert.equal((await workshop.post(feedbackRoute, { rating, comment: 'Muy claro' })).status, 201);
      rows.push(`${rating},\r\n`, `${rating},Muy claro\r\n`);
    }
    assert.equal(await workshop.csv('feedback.csv'), feedbackHeader + rows.join(''));
    assert.equal(await workshop.csv('registrations.csv'), registrationHeader + registration);
  }
});

test('conserva comas, comillas y saltos de línea dentro del comentario', async context => {
  const workshop = await startWorkshop(context);
  const comment = 'Muy útil, "gracias"\nOtra línea';
  assert.equal((await workshop.post(feedbackRoute, { rating: 5, comment })).status, 201);
  assert.equal((await workshop.post(feedbackRoute, { rating: 1, comment: ' \n\t' })).status, 201);
  assert.equal(await workshop.csv('feedback.csv'), feedbackHeader +
    '5,"Muy útil, ""gracias""\nOtra línea"\r\n1,\r\n');
});

test('rechaza feedback inválido o con datos de asistencia sin escribir filas', async context => {
  const workshop = await startWorkshop(context);
  const cases = [
    [{}, 'rating'],
    [{ rating: 0 }, 'rating'],
    [{ rating: 6 }, 'rating'],
    [{ rating: 3.5 }, 'rating'],
    [{ rating: '3' }, 'rating'],
    [{ rating: 3, comment: null }, 'comment'],
    [{ rating: 3, name: 'Ana' }, 'name'],
    [{ rating: 3, attendeeId: 'A01' }, 'attendeeId'],
  ];

  for (const [body, field] of cases) {
    const response = await workshop.post(feedbackRoute, body);
    assert.equal(response.status, 400);
    assert.ok((await response.json()).fieldErrors[field]);
  }
  assert.equal(await workshop.csv('feedback.csv'), feedbackHeader);
});

test('responde en JSON a cuerpos HTTP inválidos en ambos endpoints', async context => {
  const workshop = await startWorkshop(context);
  const cases = [
    ['application/json', '{', 400],
    ['application/json', '[]', 400],
    ['application/json', '', 400],
    ['application/json', JSON.stringify({ text: 'x'.repeat(102400) }), 413],
    ['text/plain', '{}', 415],
  ];
  for (const route of [registrationRoute, feedbackRoute]) {
    for (const [contentType, body, status] of cases) {
      const response = await workshop.request(route, {
        method: 'POST',
        headers: { 'content-type': contentType },
        body,
      });
      assert.equal(response.status, status);
      assert.equal(typeof (await response.json()).message, 'string');
    }
  }
  assert.equal(await workshop.csv('registrations.csv'), registrationHeader);
  assert.equal(await workshop.csv('feedback.csv'), feedbackHeader);
});

test('encola envíos simultáneos, preserva los bytes anteriores y reinicia sin repetir encabezados', async context => {
  const workshop = await startWorkshop(context);
  assert.equal((await workshop.post(registrationRoute, { name: 'Inicial' })).status, 201);
  assert.equal((await workshop.post(feedbackRoute, { rating: 1 })).status, 201);
  const before = await workshop.csv('registrations.csv');
  const names = Array.from({ length: 20 }, (_, index) => `Asistente ${index}`);
  const responses = await Promise.all(names.map(name => workshop.post(registrationRoute, { name })));
  assert.ok(responses.every(response => response.status === 201));
  const updated = await workshop.csv('registrations.csv');
  assert.ok(updated.startsWith(before));
  const appended = updated.slice(before.length).trimEnd().split('\r\n');
  assert.deepEqual(appended.sort(), names.map(name => `${name},,`).sort());

  await workshop.close();
  const restarted = await startWorkshop(context, workshop.dataDirectory);
  assert.equal(await restarted.csv('registrations.csv'), updated);
  assert.equal(await restarted.csv('feedback.csv'), feedbackHeader + '1,\r\n');
  assert.equal((await restarted.post(registrationRoute, { name: 'Después del reinicio' })).status, 201);
  assert.equal(await restarted.csv('registrations.csv'), updated + 'Después del reinicio,,\r\n');
});

test('un fallo de escritura detiene solo el CSV afectado y evita confirmar el envío', async context => {
  const workshop = await startWorkshop(context);
  assert.equal((await workshop.post(registrationRoute, { name: 'Inicial' })).status, 201);
  const file = join(workshop.dataDirectory, 'registrations.csv');
  const backup = `${file}.backup`;
  await rename(file, backup);
  await mkdir(file);
  const failed = await workshop.post(registrationRoute, { name: 'No guardado' });
  assert.equal(failed.status, 500);
  assert.deepEqual(await failed.json(), { message: 'No se pudo guardar el envío.' });

  await rmdir(file);
  await rename(backup, file);
  assert.equal((await workshop.post(registrationRoute, { name: 'Sigue detenido' })).status, 500);
  assert.equal(await workshop.csv('registrations.csv'), registrationHeader + 'Inicial,,\r\n');
  assert.equal((await workshop.post(feedbackRoute, { rating: 4 })).status, 201);
  assert.equal(await workshop.csv('feedback.csv'), feedbackHeader + '4,\r\n');
});

test('al arrancar protege un CSV cuya última fila carece de terminador', async context => {
  const workshop = await startWorkshop(context);
  await workshop.close();
  await appendFile(join(workshop.dataDirectory, 'registrations.csv'), 'Parcial,');
  const restarted = await startWorkshop(context, workshop.dataDirectory);
  assert.equal((await restarted.post(registrationRoute, { name: 'Ana' })).status, 500);
  assert.equal(await restarted.csv('registrations.csv'), registrationHeader + 'Parcial,');
  assert.equal((await restarted.post(feedbackRoute, { rating: 4 })).status, 201);
});

test('sirve los dos formularios y mantiene los CSV fuera del acceso HTTP', async context => {
  const workshop = await startWorkshop(context);
  const home = await workshop.request('/');
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /<form[^>]+action="\/api\/registrations"/);
  assert.match(html, /<form[^>]+action="\/api\/feedback"/);
  for (const file of ['/app.js', '/styles.css']) {
    assert.equal((await workshop.request(file)).status, 200);
  }
  for (const file of ['registrations.csv', 'feedback.csv']) {
    assert.equal((await workshop.request(`/data/${file}`)).status, 404);
  }
  for (const route of [registrationRoute, feedbackRoute]) {
    for (const method of ['GET', 'PUT', 'PATCH', 'DELETE']) {
      assert.equal((await workshop.request(route, { method })).status, 404);
    }
  }
});
