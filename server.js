const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { promisify } = require('node:util');

const publicDirectory = path.join(__dirname, 'public');
const defaultDataDirectory = path.join(__dirname, 'data');
const invalidSubmission = 'Revisa los datos del envío.';
const unsupportedMedia = 'El envío debe estar en formato JSON.';
const storageError = 'No se pudo guardar el envío.';
const appendFile = promisify(fs.appendFile);
const registrationColumns = ['name', 'email', 'role'];
const feedbackColumns = ['rating', 'comment'];
const emailPattern = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;

const parseSubmission = [
  (request, response, next) => {
    const contentType = request.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
    if (contentType !== 'application/json') {
      return response.status(415).json({ message: unsupportedMedia });
    }
    next();
  },
  express.json({ limit: '100kb' }),
];

function handleRequestError(error, request, response, next) {
  if (response.headersSent) return next(error);
  switch (error.status) {
    case 400:
      return response.status(400).json({ message: invalidSubmission });
    case 413:
      return response.status(413).json({ message: 'El envío supera el tamaño permitido.' });
    case 415:
      return response.status(415).json({ message: unsupportedMedia });
    default:
      return response.status(500).json({ message: storageError });
  }
}

function submit(columns, validate, append, message) {
  return async (request, response) => {
    const body = request.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return response.status(400).json({ message: invalidSubmission });
    }
    const unexpectedFields = Object.keys(body)
      .filter(key => !columns.includes(key))
      .map(key => [key, 'Campo no permitido.']);
    const { values, errors } = validate(body);
    const fieldErrors = { ...Object.fromEntries(unexpectedFields), ...errors };
    if (Object.keys(fieldErrors).length > 0) {
      return response.status(400).json({ message: invalidSubmission, fieldErrors });
    }
    await append(values);
    response.status(201).json({ message });
  };
}

function optionalText(value) {
  return typeof value === 'string' && value.trim() ? value : '';
}

function validateRegistration({ name, email, role }) {
  const errors = {};
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = optionalText(email).trim();
  if (!trimmedName) errors.name = 'Escribe tu nombre.';
  if ((email !== undefined && typeof email !== 'string') || (trimmedEmail && !emailPattern.test(trimmedEmail))) {
    errors.email = 'Escribe un correo electrónico válido.';
  }
  if (role !== undefined && typeof role !== 'string') errors.role = 'Escribe el rol como texto.';
  return { values: [trimmedName, trimmedEmail, optionalText(role)], errors };
}

function validateFeedback({ rating, comment }) {
  const errors = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Selecciona una calificación entera del 1 al 5.';
  }
  if (comment !== undefined && typeof comment !== 'string') errors.comment = 'Escribe el comentario como texto.';
  return { values: [rating, optionalText(comment)], errors };
}

function formatCsvRow(values) {
  const cells = values.map(value => {
    const text = String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  });
  return `${cells.join(',')}\r\n`;
}

async function createCsvWriter(file, columns) {
  const existing = await fs.promises.open(file, 'r').catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  let size = 0;
  if (existing) {
    try {
      size = (await existing.stat()).size;
      if (size > 0) {
        const tail = Buffer.alloc(1);
        await existing.read(tail, 0, 1, size - 1);
        if (tail[0] !== 10) {
          const error = new Error(`Revisa la última fila de ${path.basename(file)} antes de reanudar.`);
          console.error(error.message);
          return async () => { throw error; };
        }
      }
    } finally {
      await existing.close();
    }
  }
  if (size === 0) await appendFile(file, formatCsvRow(columns), 'utf8');

  // A rejected append stops later writes to this file because it may have written a partial row.
  let pending = Promise.resolve();
  return values => {
    pending = pending.then(async () => {
      try {
        await appendFile(file, formatCsvRow(values), 'utf8');
      } catch (error) {
        console.error(`Escrituras detenidas en ${path.basename(file)}: ${error.code ?? error.message}`);
        throw error;
      }
    });
    return pending;
  };
}

async function createApp({ dataDirectory = defaultDataDirectory } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.static(publicDirectory));

  await fs.promises.mkdir(dataDirectory, { recursive: true });
  const appendRegistration = await createCsvWriter(path.join(dataDirectory, 'registrations.csv'), registrationColumns);
  const appendFeedback = await createCsvWriter(path.join(dataDirectory, 'feedback.csv'), feedbackColumns);

  app.post('/api/registrations', parseSubmission,
    submit(registrationColumns, validateRegistration, appendRegistration, 'Registro guardado.'));
  app.post('/api/feedback', parseSubmission,
    submit(feedbackColumns, validateFeedback, appendFeedback, 'Feedback guardado.'));

  app.use(handleRequestError);
  return app;
}

if (require.main === module) {
  createApp()
    .then(app => app.listen(3000, error => {
      if (error) throw error;
      console.log('Taller disponible en http://localhost:3000');
    }))
    .catch(error => {
      console.error('No se pudo iniciar el taller:', error.message);
      process.exitCode = 1;
    });
}

module.exports = { createApp };
